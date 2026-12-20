import unittest
import pandas as pd
from analysis.build import count,clean,build
class TestAnalysis(unittest.TestCase):
    def test_boundaries(self):
        self.assertEqual(count('abridged bridge BRIDGES bridgehead', ['bridge','bridges'])[0],2)
    def test_window(self):
        self.assertEqual(count('a b c d cloud e f g h', ['cloud']),(1,dict.fromkeys('bcdefg',1)))
    def test_duplicates(self):
        df=pd.DataFrame({'word':'Cloud','sentence':['the cloud','The  Cloud',None,' ','the cloud'],'source_type':['authentic']*4+['authored']})
        self.assertEqual(len(clean(df)),2)
    def test_content(self):
        build()
