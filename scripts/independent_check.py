# Independent cross-check of the expected values used in the verification suite.
# Uses its OWN atomic-mass table and hand-built molar masses (no application code).
# Run with:  python scripts/independent_check.py
# Independent check: own mass table, hand-built molar masses
m = dict(H=1.008,C=12.011,N=14.007,O=15.999,Na=22.990,Ag=107.868,Al=26.982,S=32.06,Cu=63.546,Br=79.904,K=39.098,Mn=54.938,Cl=35.45,Ca=40.078,Fe=55.845,Mg=24.305)
M = lambda **k: sum(m[e]*n for e,n in k.items())
Na2CO3=M(Na=2,C=1,O=3); AgNO3=M(Ag=1,N=1,O=3); Ag2CO3=M(Ag=2,C=1,O=3)
print('Na2CO3',Na2CO3,'AgNO3',AgNO3,'Ag2CO3',Ag2CO3)
n=2.33/Na2CO3; print('Ex1 AgNO3 g', n*2*AgNO3, 'Ag2CO3 g', n*Ag2CO3)
Al2SO43=M(Al=2,S=3,O=12); print('Al2(SO4)3',Al2SO43,'Ex2 g', 12.5/m['Al']/2*Al2SO43)
CuNO32=M(Cu=1,N=2,O=6); print('Cu(NO3)2',CuNO32,'Ex3 g',5.25*CuNO32)
print('NH3 mol', 4.0*2/3)
print('H2/O2: H2O mol', 2.0*2, 'H2 left', 5.0-4.0)
HBrO3=M(H=1,Br=1,O=3); Br2=M(Br=2); nb=20.0/HBrO3*3; print('HBrO3',HBrO3,'Br2 g',nb*Br2,'pct',47.3/(nb*Br2)*100)
C7H8=M(C=7,H=8); KC=M(K=1,C=7,H=5,O=2); t=8.60/C7H8*KC; print('C7H8',C7H8,'KC7H5O2',KC,'theo',t,'act70',0.7*t)
th=13.4/0.6; print('needed C7H8', th/KC*C7H8)
print('H2O',M(H=2,O=1),'CaCO3',M(Ca=1,C=1,O=3),'CuSO4.5H2O',M(Cu=1,S=1,O=4)+5*M(H=2,O=1))
print('Fe 10g + CuSO4 -> Cu g', 10/m['Fe']*m['Cu'])
# limiting in grams: 10.0 g H2 + 50.0 g N2 -> NH3
nH=10.0/M(H=2); nN=50.0/M(N=2); print('nH2',nH,'nN2',nN,'NH3 from H2',nH*2/3,'from N2',nN*2, 'NH3 g', min(nH*2/3,nN*2)*M(N=1,H=3), 'H2 left g', (nH-nN*3)*M(H=2))
