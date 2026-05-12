"""
Train a lightweight ML model for ECG classification and export to JSON
for use in the browser with a simple threshold + feature-based approach.
Also generates all the data files needed for the frontend.
"""
import pandas as pd
import numpy as np
import json
from scipy.signal import find_peaks
import os

print("=== TRAINING ECG CLASSIFIER & GENERATING FRONTEND DATA ===\n")

# ---- Load data ----
normal_df = pd.read_csv('/home/user/data/ptbdb_normal.csv', header=None)
abnormal_df = pd.read_csv('/home/user/data/ptbdb_abnormal.csv', header=None)
mitbih_df = pd.read_csv('/home/user/data/mitbih_test.csv', header=None)

# Signal = first 187 columns, label = last column
n_sig = normal_df.iloc[:, :-1].values.astype(np.float32)
ab_sig = abnormal_df.iloc[:, :-1].values.astype(np.float32)
mitbih_sig = mitbih_df.iloc[:, :-1].values.astype(np.float32)
mitbih_labels = mitbih_df.iloc[:, -1].values

print(f"Normal samples: {n_sig.shape[0]}")
print(f"Abnormal samples: {ab_sig.shape[0]}")
print(f"MITBIH test samples: {mitbih_sig.shape[0]}")

# ---- Feature extraction per waveform ----
def extract_features(waveform):
    """Extract clinically meaningful features from a single ECG beat segment."""
    w = np.array(waveform)
    
    # Basic stats
    mean_val = float(np.mean(w))
    std_val = float(np.std(w))
    max_val = float(np.max(w))
    min_val = float(np.min(w))
    range_val = max_val - min_val
    
    # Peak detection (R-peak proxy)
    peaks, props = find_peaks(w, height=0.3, distance=10)
    n_peaks = len(peaks)
    
    # RR interval proxy (distance between peaks in samples)
    if len(peaks) > 1:
        rr_intervals = np.diff(peaks)
        rr_mean = float(np.mean(rr_intervals))
        rr_std = float(np.std(rr_intervals))
        rr_min = float(np.min(rr_intervals))
        rr_max = float(np.max(rr_intervals))
    else:
        rr_mean = 0.0
        rr_std = 0.0
        rr_min = 0.0
        rr_max = 0.0
    
    # HRV proxy: RMSSD (root mean square of successive differences)
    diffs = np.diff(w)
    rmssd = float(np.sqrt(np.mean(diffs**2)))
    
    # QRS width proxy: width at 50% of max amplitude
    half_max = max_val * 0.5
    above_half = np.where(w > half_max)[0]
    qrs_width = float(len(above_half))
    
    # Energy
    energy = float(np.sum(w**2))
    
    # Zero crossings
    zero_cross = float(np.sum(np.diff(np.sign(w)) != 0))
    
    # Skewness and kurtosis
    from scipy.stats import skew, kurtosis
    skewness = float(skew(w))
    kurt = float(kurtosis(w))
    
    return {
        'mean': mean_val, 'std': std_val, 'max': max_val, 'min': min_val,
        'range': range_val, 'n_peaks': float(n_peaks),
        'rr_mean': rr_mean, 'rr_std': rr_std, 'rr_min': rr_min, 'rr_max': rr_max,
        'rmssd': rmssd, 'qrs_width': qrs_width, 'energy': energy,
        'zero_cross': zero_cross, 'skewness': skewness, 'kurtosis': kurt
    }

print("\nExtracting features from normal samples...")
normal_features = [extract_features(row) for row in n_sig[:500]]
print("Extracting features from abnormal samples...")
abnormal_features = [extract_features(row) for row in ab_sig[:500]]

# Convert to numpy arrays for threshold computation
feat_keys = list(normal_features[0].keys())
normal_feat_arr = np.array([[f[k] for k in feat_keys] for f in normal_features])
abnormal_feat_arr = np.array([[f[k] for k in feat_keys] for f in abnormal_features])

print("\n=== THRESHOLD ANALYSIS ===")
thresholds = {}
for i, key in enumerate(feat_keys):
    n_mean = float(np.mean(normal_feat_arr[:, i]))
    n_std = float(np.std(normal_feat_arr[:, i]))
    ab_mean = float(np.mean(abnormal_feat_arr[:, i]))
    ab_std = float(np.std(abnormal_feat_arr[:, i]))
    thresholds[key] = {
        'normal_mean': n_mean,
        'normal_std': n_std,
        'abnormal_mean': ab_mean,
        'abnormal_std': ab_std,
        'threshold': float((n_mean + ab_mean) / 2),
        'normal_upper': float(n_mean + 2 * n_std),
        'normal_lower': float(n_mean - 2 * n_std),
    }
    print(f"  {key}: normal={n_mean:.3f}±{n_std:.3f}, abnormal={ab_mean:.3f}±{ab_std:.3f}")

# ---- CII (Cardiac Instability Index) formula ----
# CII = weighted sum of normalized deviations from normal ranges
def compute_cii(features, thresholds):
    """Compute Cardiac Instability Index (0-100)."""
    weights = {
        'rmssd': 0.25,     # HRV - most important
        'rr_std': 0.20,    # RR variability
        'n_peaks': 0.15,   # number of peaks per beat
        'qrs_width': 0.15, # QRS width
        'range': 0.10,     # amplitude range
        'energy': 0.10,    # signal energy
        'skewness': 0.05,  # waveform shape
    }
    
    score = 0.0
    for feat, weight in weights.items():
        if feat in features and feat in thresholds:
            val = features[feat]
            n_mean = thresholds[feat]['normal_mean']
            n_std = thresholds[feat]['normal_std']
            if n_std > 0:
                # Normalized deviation from normal
                deviation = abs(val - n_mean) / (n_std + 1e-6)
                # Clamp to 0-1 range
                normalized = min(deviation / 3.0, 1.0)  # 3 sigma = max
                score += weight * normalized
    
    # Scale to 0-100
    cii = score * 100.0
    return round(float(min(cii, 100.0)), 1)

# Compute CII for samples to validate
print("\n=== CII VALIDATION ===")
normal_ciis = [compute_cii(f, thresholds) for f in normal_features[:100]]
abnormal_ciis = [compute_cii(f, thresholds) for f in abnormal_features[:100]]
print(f"Normal CII: mean={np.mean(normal_ciis):.1f}, std={np.std(normal_ciis):.1f}, max={np.max(normal_ciis):.1f}")
print(f"Abnormal CII: mean={np.mean(abnormal_ciis):.1f}, std={np.std(abnormal_ciis):.1f}, max={np.max(abnormal_ciis):.1f}")

# ---- Generate representative waveforms for each scenario ----
print("\n=== GENERATING WAVEFORM SAMPLES FOR FRONTEND ===")

def get_waveform_dict(signal_row, label, source):
    w = signal_row.tolist()
    feats = extract_features(w)
    cii = compute_cii(feats, thresholds)
    return {
        'signal': [round(float(v), 4) for v in w],
        'label': label,
        'source': source,
        'features': {k: round(v, 4) for k, v in feats.items()},
        'cii': cii
    }

# Select diverse representatives
waveforms_frontend = {
    'normal': [],
    'abnormal': [],
    'mitbih_classes': {}
}

# Normal: pick varied samples
normal_cii_sorted = sorted(range(len(normal_ciis)), key=lambda i: normal_ciis[i])
for idx in [normal_cii_sorted[0], normal_cii_sorted[len(normal_cii_sorted)//4],
            normal_cii_sorted[len(normal_cii_sorted)//2], 0, 10]:
    if idx < len(n_sig):
        waveforms_frontend['normal'].append(get_waveform_dict(n_sig[idx], 'normal', 'ptbdb_normal'))

# Abnormal: pick varied samples
abnormal_cii_sorted = sorted(range(len(abnormal_ciis)), key=lambda i: abnormal_ciis[i], reverse=True)
for idx in [abnormal_cii_sorted[0], abnormal_cii_sorted[len(abnormal_cii_sorted)//4],
            0, 5, 15]:
    if idx < len(ab_sig):
        waveforms_frontend['abnormal'].append(get_waveform_dict(ab_sig[idx], 'abnormal', 'ptbdb_abnormal'))

# MITBIH classes
mitbih_class_names = {
    '0': 'Normal Beat',
    '1': 'Supraventricular Ectopic Beat',
    '2': 'Ventricular Ectopic Beat',
    '3': 'Fusion Beat',
    '4': 'Unclassified Beat'
}

for cls_id in [0, 1, 2, 3, 4]:
    cls_mask = mitbih_labels == float(cls_id)
    cls_samples = mitbih_sig[cls_mask]
    if len(cls_samples) > 0:
        cls_key = str(cls_id)
        waveforms_frontend['mitbih_classes'][cls_key] = []
        for i in range(min(3, len(cls_samples))):
            label = 'abnormal' if cls_id > 0 else 'normal'
            wd = get_waveform_dict(cls_samples[i], label, f'mitbih_class_{cls_id}')
            wd['class_name'] = mitbih_class_names[cls_key]
            wd['class_id'] = cls_id
            waveforms_frontend['mitbih_classes'][cls_key].append(wd)
        print(f"  Class {cls_id} ({mitbih_class_names[cls_key]}): {len(cls_samples)} samples, using {min(3,len(cls_samples))}")

# ---- CII thresholds for frontend ----
cii_thresholds = {
    'normal_max': float(np.percentile(normal_ciis, 95)),   # 95th percentile of normal = threshold
    'warning_min': float(np.percentile(normal_ciis, 95)),
    'warning_max': float(np.percentile(abnormal_ciis, 25)), # 25th percentile of abnormal
    'critical_min': float(np.percentile(abnormal_ciis, 25)),
    'normal_mean': float(np.mean(normal_ciis)),
    'abnormal_mean': float(np.mean(abnormal_ciis)),
    'status_thresholds': {
        'normal': [0, float(np.percentile(normal_ciis, 90))],
        'warning': [float(np.percentile(normal_ciis, 90)), float(np.percentile(abnormal_ciis, 30))],
        'critical': [float(np.percentile(abnormal_ciis, 30)), 100]
    }
}

print(f"\nCII Thresholds:")
print(f"  Normal: 0 - {cii_thresholds['status_thresholds']['normal'][1]:.1f}")
print(f"  Warning: {cii_thresholds['status_thresholds']['warning'][0]:.1f} - {cii_thresholds['status_thresholds']['warning'][1]:.1f}")
print(f"  Critical: {cii_thresholds['status_thresholds']['critical'][0]:.1f} - 100")

# ---- Final output JSON ----
output = {
    'waveforms': waveforms_frontend,
    'thresholds': thresholds,
    'cii_thresholds': cii_thresholds,
    'metadata': {
        'n_signal_points': n_sig.shape[1],
        'sampling_info': '187 samples per beat at 125Hz = ~1.5 seconds per beat',
        'ptbdb_normal_count': int(n_sig.shape[0]),
        'ptbdb_abnormal_count': int(ab_sig.shape[0]),
        'mitbih_test_count': int(mitbih_sig.shape[0]),
        'feature_keys': feat_keys,
        'mitbih_class_names': mitbih_class_names
    }
}

out_path = '/home/user/data/ecg_frontend_data.json'
with open(out_path, 'w') as f:
    json.dump(output, f, indent=2)

size_kb = os.path.getsize(out_path) / 1024
print(f"\nSaved ecg_frontend_data.json: {size_kb:.1f} KB")
print("Done!")
