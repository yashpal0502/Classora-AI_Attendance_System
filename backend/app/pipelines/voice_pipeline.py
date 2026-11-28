import io
import librosa
import numpy as np
from resemblyzer import VoiceEncoder, preprocess_wav

_encoder = None


def load_voice_encoder():
    global _encoder
    if _encoder is None:
        _encoder = VoiceEncoder()
    return _encoder


def get_voice_embedding(audio_bytes):
    try:
        encoder = load_voice_encoder()
        audio, _ = librosa.load(io.BytesIO(audio_bytes), sr=16000)
        wave = preprocess_wav(audio)
        embedding = encoder.embed_utterance(wave).tolist()
        return embedding
    except Exception:
        return None


def identify_speaker(new_embedding, candidates_dict, threshold=0.65):
    if new_embedding is None or not candidates_dict:
        return None, 0.0
    best_sid, best_score = None, -1.0
    for sid, stored_embedding in candidates_dict.items():
        if stored_embedding:
            similarity = np.dot(new_embedding, stored_embedding)
            if similarity > best_score:
                best_score, best_sid = similarity, sid
    return (best_sid, best_score) if best_score >= threshold else (None, best_score)


def process_bulk_audio(audio_bytes, candidates_dict, threshold=0.65):
    try:
        encoder = load_voice_encoder()
        audio, sr = librosa.load(io.BytesIO(audio_bytes), sr=16000)
        # segments contain pair of one detected non-silent interval - [[start, end], [start,end], ....., [start, end]]
        segments = librosa.effects.split(audio, top_db=30)
        # stores the identified students and their best similarity scores.
        results = {}
        for start, end in segments:
            if end - start < sr * 0.5:
                continue
            embedding = encoder.embed_utterance(preprocess_wav(audio[start:end]))
            sid, score = identify_speaker(embedding, candidates_dict, threshold)
            if sid and (sid not in results or score > results[sid]):
                results[sid] = score
        return results
    except Exception:
        return {}
