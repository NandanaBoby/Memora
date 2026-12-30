import csv
import re
from pathlib import Path

from sqlalchemy import case, or_

from app.database import SessionLocal
from app.models.email import Email
from app.routers.search import search

CSV_PATH = Path(__file__).resolve().parents[1] / "eval" / "questions.csv"
K = 5

STOPWORDS = set(
    "a about an and any are as at be by can did do does for from had has have how "
    "i in is it me my of on or show tell that the there this to was were what "
    "when where which who why will with you your".split()
)


def keyword_search(question):
    words = re.findall(r"\w+", question.lower())
    terms = {w for w in words if len(w) > 1 and w not in STOPWORDS}
    if not terms:
        return []

    # One point for each term found in the subject or body
    score = sum(
        case((or_(Email.subject.ilike(f"%{t}%"), Email.body.ilike(f"%{t}%")), 1), else_=0)
        for t in terms
    )
    with SessionLocal() as db:
        rows = (
            db.query(Email.subject)
            .filter(score > 0)
            .order_by(score.desc(), Email.id.desc())
            .limit(K)
            .all()
        )
    return [subject or "" for (subject,) in rows]


def semantic_search(question):
    # /search returns chunks, so fetch extra and keep the first K different emails
    emails = {}
    for r in search(q=question, top_k=50):
        key = (r["email_subject"], r["email_sender"], r["email_date"])
        emails.setdefault(key, r["email_subject"] or "")
    return list(emails.values())[:K]


def is_hit(subjects, expected):
    return any(expected.lower() in s.lower() for s in subjects)


def main():
    with open(CSV_PATH, newline="", encoding="utf-8-sig") as f:
        rows = [
            (r["question"].strip(), r["expected_subject_contains"].strip())
            for r in csv.DictReader(f)
            if r["question"] and r["expected_subject_contains"]
        ]
    if not rows:
        print(f"No questions found in {CSV_PATH}")
        return

    keyword_hits = semantic_hits = 0
    print(f"{'Question':<50} {'Keyword':<8} {'Semantic':<8}")
    for question, expected in rows:
        kw = is_hit(keyword_search(question), expected)
        sem = is_hit(semantic_search(question), expected)
        keyword_hits += kw
        semantic_hits += sem
        print(f"{question[:50]:<50} {'hit' if kw else 'miss':<8} {'hit' if sem else 'miss':<8}")

    total = len(rows)
    print(f"\nKeyword  hit@{K}: {keyword_hits}/{total} = {keyword_hits / total:.0%}")
    print(f"Semantic hit@{K}: {semantic_hits}/{total} = {semantic_hits / total:.0%}")


if __name__ == "__main__":
    main()