import re
from ..utils.keywords import KEYWORDS, CATEGORIES

class ScoreService:
    def __init__(self, messages):
        text = " ".join([m.content for m in messages if getattr(m, "role", None) == "user"])
        self.text = text.lower()
        self.cat_hits = {c: 0 for c in CATEGORIES}
        self.cat_detail_bonus = {c: 0 for c in CATEGORIES}

    def _normalize_word(self, word):
        if word.endswith('s') and len(word) > 1:
            return word[:-1]
        return word

    def analyze(self):
        for cat in CATEGORIES:
            words = KEYWORDS[cat]
            unique_hits = set()
            normalized_text = self.text
            
            for w in words:
                pattern = r"\b" + re.escape(w.lower()) + r"\b"
                if re.search(pattern, normalized_text):
                    unique_hits.add(w)
                else:
                    normalized_word = self._normalize_word(w.lower())
                    if normalized_word != w.lower():
                        pattern_norm = r"\b" + re.escape(normalized_word) + r"s?\b"
                        if re.search(pattern_norm, normalized_text):
                            unique_hits.add(w)
            
            hits = len(unique_hits)
            self.cat_hits[cat] = hits
            
            if cat == "hydration" and ("drink water" in self.text or "glasses of water" in self.text or "enough water" in self.text):
                self.cat_detail_bonus[cat] += 0.15
            elif cat == "balanced_meals" and ("balanced meal" in self.text or "balanced meals" in self.text):
                self.cat_detail_bonus[cat] += 0.15
            elif cat == "meal_timing" and ("regular" in self.text and ("meal" in self.text or "eating" in self.text)):
                self.cat_detail_bonus[cat] += 0.15
            elif cat == "fruits_vegetables" and ("variety" in self.text or "colors" in self.text):
                self.cat_detail_bonus[cat] += 0.1
            elif cat == "processed_foods" and ("avoid" in self.text or "awareness" in self.text):
                self.cat_detail_bonus[cat] += 0.1

        cat_scores = {}
        for cat in CATEGORIES:
            denom = max(1, len(KEYWORDS[cat]))
            base_score = self.cat_hits[cat] / denom
            if self.cat_hits[cat] >= 2:
                base_score = max(base_score, 0.3)
            
            cat_scores[cat] = min(1.0, base_score + self.cat_detail_bonus[cat])

        final = sum(cat_scores.values()) / len(cat_scores)
        score = int(final * 100)
        score = max(0, min(100, score))
        
        return {
            "score": score,
            "per_category": cat_scores,
            "raw_hits": self.cat_hits
        }
