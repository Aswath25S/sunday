"""Reproducible primary-source discovery. No model calls or warehouse mutations."""
import argparse,asyncio
from datetime import date
from radar.competitors.backfill import collect
parser=argparse.ArgumentParser()
parser.add_argument('--as-of',type=date.fromisoformat,required=True)
parser.add_argument('--max-pages',type=int,default=120)
parser.add_argument('--company',action='append')
args=parser.parse_args()
asyncio.run(collect(args.as_of,args.max_pages,args.company))
