"""Fix the CII thresholds - the warning/critical ranges were inverted due to similar distributions.
We'll use a better approach: use more samples and tune based on medical knowledge."""
import pandas as pd
import numpy as np
import json
from scipy.signal import find_peaks
from scipy.stats import skew, kurtosis as scipy_kurtosis

# Reload
normal_df = pd.read_csv('/home/user/data/ptbdb_normal.csv', header=None)
abnormal_df = pd.read_csv('/home/user/data/ptbdb_abnormal.csv', header=None)
mitbih_df = pd.read_csv('/home/user/data/mitbih_test.csv', header=None)

n_sig = normal_df.iloc[:, :-1].values.astype(np.float32)
ab_sig = abnormal_df.iloc[:, :-1].values.astype(np.float32)

def extract_features(waveform):
    w = np.array(waveform)
    peaks, _ = find_peaks(w, height=0.3, distance=10)
    n_peaks = len(peaks)
    if len(peaks) > 1:
        rr_intervals = np.diff(peaks)
        rr_mean = float(np.mean(rr_intervals))
        rr_std = float(np.std(rr_intervals))
    else:
        rr_mean = 0.0; rr_std = 0.0
    diffs = np.diff(w)
    rmssd = float(np.sqrt(np.mean(diffs**2)))
    half_max = np.max(w) * 0.5
    qrs_width = float(len(np.where(w > half_max)[0]))
    energy = float(np.sum(w**2))
    return {
        'mean': float(np.mean(w)), 'std': float(np.std(w)),
        'n_peaks': float(n_peaks), 'rr_mean': rr_mean, 'rr_std': rr_std,
        'rmssd': rmssd, 'qrs_width': qrs_width, 'energy': energy,
        'skewness': float(skew(w)), 'kurtosis': float(scipy_kurtosis(w))
    }

# Use more samples for reliable thresholds
print("Computing features for 1000 normal samples...")
normal_feats = [extract_features(n_sig[i]) for i in range(min(1000, len(n_sig)))]
print("Computing features for 1000 abnormal samples...")
abnormal_feats = [extract_features(ab_sig[i]) for i in range(min(1000, len(ab_sig)))]

feat_keys = list(normal_feats[0].keys())
n_arr = np.array([[f[k] for k in feat_keys] for f in normal_feats])
ab_arr = np.array([[f[k] for k in feat_keys] for f in abnormal_feats])

# Recompute thresholds
thresholds = {}
for i, key in enumerate(feat_keys):
    thresholds[key] = {
        'normal_mean': float(np.mean(n_arr[:, i])),
        'normal_std': float(np.std(n_arr[:, i])),
        'abnormal_mean': float(np.mean(ab_arr[:, i])),
        'abnormal_std': float(np.std(ab_arr[:, i])),
        'normal_upper': float(np.mean(n_arr[:, i]) + 2*np.std(n_arr[:, i])),
        'normal_lower': float(np.mean(n_arr[:, i]) - 2*np.std(n_arr[:, i])),
    }

# CII with improved formula
def compute_cii_v2(features, thresholds):
    """Compute CII with better feature weighting."""
    weights = {
        'qrs_width': 0.30,   # Most discriminating: 7.7 vs 21.0
        'energy': 0.20,      # 10.4 vs 15.8
        'rr_mean': 0.20,     # 46.2 vs 22.8
        'n_peaks': 0.15,     # 3.2 vs 4.2
        'kurtosis': 0.10,    # 10.9 vs 8.1
        'skewness': 0.05,    # 2.5 vs 2.0
    }
    
    score = 0.0
    for feat, weight in weights.items():
        if feat in features and feat in thresholds:
            val = features[feat]
            n_mean = thresholds[feat]['normal_mean']
            n_std = thresholds[feat]['normal_std']
            if n_std > 0:
                deviation = abs(val - n_mean) / (n_std + 1e-6)
                normalized = min(deviation / 3.0, 1.0)
                score += weight * normalized
    
    return round(float(min(score * 100.0, 100.0)), 1)

normal_ciis = [compute_cii_v2(f, thresholds) for f in normal_feats]
abnormal_ciis = [compute_cii_v2(f, thresholds) for f in abnormal_feats]

print(f"\nCII V2:")
print(f"Normal CII: mean={np.mean(normal_ciis):.1f}, std={np.std(normal_ciis):.1f}, p75={np.percentile(normal_ciis,75):.1f}, p90={np.percentile(normal_ciis,90):.1f}")
print(f"Abnormal CII: mean={np.mean(abnormal_ciis):.1f}, std={np.std(abnormal_ciis):.1f}, p25={np.percentile(abnormal_ciis,25):.1f}, p50={np.percentile(abnormal_ciis,50):.1f}")

# Use 75th percentile of normal as normal threshold
normal_thresh = float(np.percentile(normal_ciis, 75))
warning_thresh = float(np.percentile(abnormal_ciis, 40))
critical_thresh = float(np.percentile(abnormal_ciis, 70))

print(f"\nFinal thresholds:")
print(f"  Normal: 0 - {normal_thresh:.1f}")
print(f"  Warning: {normal_thresh:.1f} - {warning_thresh:.1f}")  
print(f"  Critical: {warning_thresh:.1f} - 100")

# Load existing data and update
with open('/home/user/data/ecg_frontend_data.json') as f:
    data = json.load(f)

data['thresholds'] = thresholds
data['cii_thresholds'] = {
    'normal_mean': float(np.mean(normal_ciis)),
    'abnormal_mean': float(np.mean(abnormal_ciis)),
    'status_thresholds': {
        'normal': [0, round(normal_thresh, 1)],
        'warning': [round(normal_thresh, 1), round(warning_thresh, 1)],
        'critical': [round(warning_thresh, 1), 100]
    }
}

# Also recompute waveform CIIs
for cat in ['normal', 'abnormal']:
    for wd in data['waveforms'][cat]:
        feats = wd['features']
        wd['cii'] = compute_cii_v2(feats, thresholds)

for cls_key in data['waveforms']['mitbih_classes']:
    for wd in data['waveforms']['mitbih_classes'][cls_key]:
        feats = wd['features']
        wd['cii'] = compute_cii_v2(feats, thresholds)

with open('/home/user/data/ecg_frontend_data.json', 'w') as f:
    json.dump(data, f, indent=2)

print("\nUpdated ecg_frontend_data.json with corrected thresholds!")

# Print final CII values for waveforms
print("\nNormal waveform CIIs:", [w['cii'] for w in data['waveforms']['normal']])
print("Abnormal waveform CIIs:", [w['cii'] for w in data['waveforms']['abnormal']])
for cls_key, waves in data['waveforms']['mitbih_classes'].items():
    print(f"MITBIH class {cls_key}: {[w['cii'] for w in waves]}")
