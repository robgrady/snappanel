import json
import unittest
from copy import deepcopy
from review import ROOT, compare, check_nets, check_module, GAPS, GROUPS
from release_gate import validate


class ReviewTest(unittest.TestCase):
    def setUp(self):
        self.item=json.loads((ROOT/'site/b2/data/pilot-HG-X1.json').read_text())
        self.sheet=self.item['sheets']

    def test_inventory_is_independent(self):
        for k,g in GROUPS.items():
            m=json.loads((ROOT/'site/b2/data'/(k+'.json')).read_text())
            rows=m['sheets']['Controls'][1:]
            diff=lambda rows:{n.split('_',1)[1] for n,_,_,state in compare(g,rows) if state in ('Missing','Wrong actuator')}
            self.assertEqual(diff(rows),GAPS[g])
            self.assertNotEqual(diff(rows[1:]),GAPS[g])

    def test_removed_control_and_leads(self):
        ref=self.sheet['Controls'].pop()[0]
        self.sheet['Wiring']=[r for r in self.sheet['Wiring'] if r[1]!=ref]
        check_nets(self.sheet)
        self.assertIn(('LMFD_20','PushButton','','Missing'),compare('LMFD',self.sheet['Controls'][1:]))

    def test_return(self):
        del self.sheet['Wiring'][2]
        with self.assertRaisesRegex(ValueError,'missing terminals'):check_nets(self.sheet)

    def test_wrong_pad_or_pin_or_host(self):
        for field in (3,4,5,6):
            sheet=deepcopy(self.sheet)
            sheet['Wiring'][3][field]=sheet['Wiring'][1][field]
            with self.assertRaises(ValueError):check_nets(sheet)

    def test_quantity(self):
        m=self.item
        self.sheet['Print'][1][0]+=1
        with self.assertRaisesRegex(ValueError,'quantity'):
            check_module(m,m,{m['kit']:(m['id'],m['count'],m['plates'],'digest')})

    def test_duplicate_name(self):
        with self.assertRaisesRegex(ValueError,'duplicate'):
            compare('LMFD', self.sheet['Controls'][1:]*2)

    def test_packed_legacy_contacts_and_counts(self):
        for k,edition in [('FP-04','b1'),('pilot-HG-02','b2')]:
            item=json.loads((ROOT/'site'/edition/'data'/(k+'.json')).read_text())
            index={item['kit']:(k,item['count'],item['plates'],'digest')}
            check_module(item,item,index)
            changes=[lambda s:s.pop('Wiring'),lambda s:s['Wiring'].pop(2),
                     lambda s:s['Print'][1].__setitem__(1,s['Print'][2][1]),
                     lambda s:s['Buy'][1].__setitem__(1,0)]
            if edition=='b2':
                changes.extend([lambda s:s['Wiring'][3].__setitem__(2,'A'),
                                lambda s:s['Wiring'][1].__setitem__(5,'D8-A · 9'),
                                lambda s:s['Wiring'][4].__setitem__(slice(3,5),['J1.X1','J2.X1'])])
            for change in changes:
                clone=deepcopy(item)
                change(clone['sheets'])
                with self.assertRaises(ValueError):check_module(clone,item,index)

    def test_stale_review(self):
        record={k:'review evidence' for k in ['scope','reviewer','sources','visual','digital','limitations','rollback']}
        record.update(tree='original',decision='publish',blockers=[])
        validate(record,'original')
        for change in [{'tree':'new'},{'blockers':['missing part']},{'decision':'hold'},{'visual':'pending'}]:
            with self.assertRaises(ValueError):validate({**record,**change},'original')
