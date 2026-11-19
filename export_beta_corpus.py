"""Exports 100% of the CPCS-371 textbook corpus and legacy interactive helper script for the React Beta app."""
import json
import os
import re

from assemble_index import CHAPTERS, clean_math
from builder.interactives import INTERACTIVES_HTML
from builder.exams_glossary import EXAMS_GLOSSARY_HTML
from builder.app_js import APP_JS
from builder.css import CSS_STYLES

def extract_js_arrays():
    exam_match = re.search(r'const EXAM_POOL = (\[[\s\S]*?\]);\s*\n\s*function startFinalExam', APP_JS)
    check_match = re.search(r'const CHECKLIST_ITEMS = (\[[\s\S]*?\]);\s*\n\s*function initChecklist', APP_JS)
    
    exam_pool = json.loads(exam_match.group(1)) if exam_match else []
    checklist_items = json.loads(check_match.group(1)) if check_match else []

    gloss_match = re.search(r'const GLOSSARY_TERMS = \[([\s\S]*?)\];', APP_JS)
    glossary = []
    if gloss_match:
        for m in re.finditer(r'\{\s*term:\s*"([^"]+)",\s*def:\s*"([^"]+)"\s*\}', gloss_match.group(1)):
            glossary.append({"term": m.group(1), "def": m.group(2)})

    flashcards = []
    for idx, g in enumerate(glossary):
        ch_num = 1 if idx < 8 else 2 if idx < 16 else 3 if idx < 26 else 4 if idx < 36 else 5 if idx < 46 else 6 if idx < 52 else 7 if idx < 58 else 8 if idx < 65 else 9
        flashcards.append({
            "id": idx,
            "ch": f"ch{ch_num}",
            "category": f"Sector {ch_num}",
            "front": g["term"],
            "back": g["def"]
        })

    return exam_pool, checklist_items, glossary, flashcards

def build_corpus():
    exam_pool, checklist_items, glossary, flashcards = extract_js_arrays()

    chapters_out = []
    for ch in CHAPTERS:
        secs_out = []
        for sec in ch["sections"]:
            cleaned_html = clean_math(sec["content"])
            plain_text = re.sub(r'<[^>]+>', ' ', cleaned_html)
            plain_text = re.sub(r'\s+', ' ', plain_text).strip()
            secs_out.append({
                "id": sec["id"],
                "num": sec["num"],
                "title": sec["title"],
                "subtitle": sec.get("subtitle", ""),
                "content": cleaned_html,
                "plainText": plain_text,
                "quiz": sec.get("quiz", [])
            })
        chapters_out.append({
            "num": ch["num"],
            "title": ch["title"],
            "subtitle": ch.get("subtitle", ""),
            "layer": ch.get("layer", ""),
            "color": ch.get("color", "#38bdf8"),
            "sections": secs_out
        })

    # Extract Formula Sheet HTML from EXAMS_GLOSSARY_HTML
    form_match = re.search(r'<section id="formulas-section"[^>]*>([\s\S]*?)</section>', clean_math(EXAMS_GLOSSARY_HTML))
    formulas_inner = form_match.group(1) if form_match else clean_math(EXAMS_GLOSSARY_HTML)

    corpus = {
        "chapters": chapters_out,
        "examPool": exam_pool,
        "checklist": checklist_items,
        "glossary": glossary,
        "flashcards": flashcards,
        "interactivesHtml": clean_math(INTERACTIVES_HTML),
        "formulasHtml": formulas_inner
    }

    out_path = os.path.join("beta_src", "data", "corpus.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(corpus, f, ensure_ascii=False)

    # Also write legacy_interactives.js so all 57 inline onclick handlers in the lesson HTML work out of the box
    # Strip the DOMContentLoaded listener at the bottom of APP_JS so React controls routing
    legacy_js = re.sub(r"document\.addEventListener\('DOMContentLoaded'[\s\S]*?\}\);", "", APP_JS)
    legacy_js = re.sub(r"window\.addEventListener\('hashchange',\s*handleRoute\);", "", legacy_js)
    with open(os.path.join("beta", "legacy_interactives.js"), "w", encoding="utf-8") as f:
        f.write(legacy_js)

    # Also export the legacy lesson CSS rules scoped cleanly for .lesson-prose
    with open(os.path.join("beta", "legacy_lesson.css"), "w", encoding="utf-8") as f:
        f.write(CSS_STYLES)

    print(f"Exported corpus ({os.path.getsize(out_path)} bytes) & legacy helpers!")
    print(f"Chapters: {len(chapters_out)}, Sections: {sum(len(c['sections']) for c in chapters_out)}, Exam Qs: {len(exam_pool)}, Checklist: {len(checklist_items)}, Glossary: {len(glossary)}, Flashcards: {len(flashcards)}")

if __name__ == "__main__":
    build_corpus()
