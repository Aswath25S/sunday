import re
EXCLUDE=r'fast.?food|quick.?service|cafe|coffee|bakery|bakeries|dessert|ice.?cream|juice|food.?truck|food.?court|delivery.?only'
INCLUDE=r'(?:^|[ _-])(?:restaurant|steakhouse|seafood|italian|mexican|japanese|french|mediterranean|gastropub|brasserie|tavern|sports.?bar|pub|brunch|american|bar|grill)(?:$|[ _-])'
def classify(category:str, confidence:float|None=None, closed:bool=False, reservation:bool=False)->tuple[bool,str]:
    if closed: return False,'Closed'
    if confidence is not None and confidence<.7: return False,'Overture confidence below 0.7'
    if reservation: return True,'Reservations link detected'
    if re.search(EXCLUDE, category,re.I): return False,'Excluded service category'
    if re.search(INCLUDE,category,re.I): return True,'Full-service category'
    return False,'Ambiguous category; needs website evidence'
