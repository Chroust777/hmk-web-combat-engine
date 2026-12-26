"""Read the dedicated description column in the project NPC cards."""
import json
import sys
import fitz

with fitz.open(sys.argv[1]) as pdf:
    rows=[]
    for number,page in enumerate(pdf,1):
        headers=page.search_for('Volný popis postavy pro generátor dle rysů')
        if not headers:
            continue
        heading,=headers
        clip=fitz.Rect(315,heading.y1+1,578,min(heading.y1+115,785))
        rows.append({'page':number,'text':' '.join(page.get_text(clip=clip).split())})
assert [row['page'] for row in rows]==list(range(4,346))
assert all(0<len(row['text'])<=3000 for row in rows)
print(json.dumps(rows,ensure_ascii=False))
