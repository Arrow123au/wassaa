// Permanent bit positions for the 図鑑. One row = 18 items. Never reorder or reuse a published position.
// A new release can add a separate page of dexCode(id) words. Individual ids also work without a page.
const table = (text) => Object.freeze(text.trim().split(/\s+/));
export const PAGES = Object.freeze({
  '!008': table(`
    s9Wg MMfN IRY5 vcoX iXak C1BX 5DCL Gwgm qNMz wH26 ZXuL ElwX 39pQ gdF7 Dl_y G6Yf lGg8 P_5W
    Z6PU 4L-u g1Jc 344f 0pYD RrI_ ObEb wYrE Pnoh ul_G ofSQ 1bqJ boe1 fa_D CLmz F0jR 4iMQ OD38
    oP1v m-S1 IcYk 6dxg NuYE fnNe yWmR eQd5 AP0W YhL- BhaF anUK wXhA xOri CYns VOin c8bX 2Rte
    o3FH DWzG UC3o CIFl JoEc ELbn aGu5 ykh5 sEyZ rTWl oY8s m7_0 awIW 5hrU LP9k v9_s 0wy1 dLmm
    hcz4 H8OL Q7TM yiPd y27j vMYN JjD3 Ad63 oNBt n8PC rOoM jkSE pET- 9x9L 00zJ KgeN Eg65 ZR_Z
    LNx3 ArsP tHTq VqHd hfVC NDNc ZkQm tPKv p17g z_BJ zrXo Ip8Z 6HZl bY8m lgqe SCis Zd51 EMeI
    HwX1 8UZ4 wUQu gyyN pGTt xtTv WRrA Ur49 xHy3 Oa7S QlS7 7Hrn IiXB jkvl fSKw hSui jWkv yYz_
    DDdb Jq_P 1u_6 Jhu_ oUa9 AoX0 5MSG 9_r6 Vj4M csl- LxPN xXsQ MJyj iskY Naao 8kHw QrcA uVvs
    TBuv Si7y _3t7 pz6h YK-g Glus KiD8 T_yl 0sLV u2Ol 7dhx 2eol PHvO A8AA naH1 LTCI zPk8 TX9Q
    kvS4 Wxci DqiN sgfB C5Zp A1UW FGCJ tbpi ZIF6 Ckv2 mmoH gNi- iBCZ k734 kc3r E8qh g7sb QdyZ
    K0wo 4odt 2Lp7 3Wfw qF8J CFsz cEco iGsh gUrq -GrD 3VGD UWBj onpD 9AQT VD00 46KA xIYk COm_
    Aeef unMA I_Gy 0bv0 yyUQ KkyZ feCS gRTQ l46f RdSd 03RM SoSm xjkK c2Gi mKQM GYR_ 5hk2 CDac
    MOx5 aEK0 p0i2 udww aNhu GOV7 ETvJ hACI Gt_U MQsi WzwJ brLY 57M4 Dovt WSIJ i8Tu uaIm PDut
    4oTo U7ol rtdA Ykyj g7EM jsyA R6eL 6brF WyZD lpUb AD95 sydw 9zA8 atm1 yh75 nE3r 9FjG WTwc
    jXBJ amu2 B0db tV7T gguu aV5L 46MX 0ekU JiLA Fjkq _Rej 1gdG tCDs 7955 h1m_ qgwP 2wOI D6Mr
    7EQ6 EVHK B8yU Jk7c okT5 EQKy JSeT 64B5 BrIJ YERH 8Lj9 nE4_ okZF BhsR eX7Y 4MpJ 4Das pXXt
    rxSA jzL0 dD7m 1dd5 pNlK rd8l lzbv ef6y oVc- -trO sQgX QUD3 zGr3 0F8z c7wz XbMA 9VSQ 4tmN
    gcSg FVTe 7-1p yGTs DGK6 Kzu0 C-HJ 7A5N yyzw c2Ov WERh Tr_P 9Ulc 9Msg 8z6u a58h yfel IngA
    Ada5 PppJ 8iiT X9KZ oSYo 1Wjf iYID 7xF6 EGrr V0MV 8bk- vAzD LBp7 WgBC zW45 8x_f Lfws Ymv4
    4KBI zyC_ Xal9 nxVV meiy kWCS xLAN oQ-9 bRV1 P_pT Bz9O FFdS Jvc2 hitk 1B_r RK18 iEyi FNwk
    Izy1 b_aJ iF8K 7eMc 4YrD ux4r BRSJ 1-Nb VW0w z2KR qV7- Fsgo rUUJ kS0z Axin 5QgN cbE- Ng3P
    tlhn mU7e ecTp rKjl zjcx 4D-c Homq Jjwh Id10 WaGA ON7I avd_ W4TV FkcF qQia weyW nYd9 rG6h
    L4Li tl2j MxdI D4Qb iSCA ll0W E6Ri VTpw ARMx CILI uYp6 ENpR YgHh 4Qnq l_h9 qye4 IJki 9i-n
    M3Q4 2hPL PmsI 2PUS 0uu8 S3Ri hp_Q Xs3i OUJc TKnS KUh0 ZuAN KQUQ -jsu WTaS yV7z BXr0 08H3
    hpSR EVuo RtdN WP8F ssCJ DUdI 0Czy ZvJx B5XY iDMG 0FcX Al7p Hq51 17St SzJ9 l9j8 0pAF s-F3
    mp3i VvyD m6UD Qsid Em5z 3Cf0 4BbT SxLd NLlc FAXH MgBM XJF7 6IGi TgWJ zc4v Ky7Q EcZV 6f4n
    D3Ju wX9n _upe AzNv GfVM JFMH ONOE Banf wwfH kiA5 Hfmh 7hqh oMfv 36I0 pccb cZPZ iTrv 63R9
    Jjnx 75CV Cm36 Z16Z -EEx iLwr 4g9q Akd6 UN64 Lwso _JUM A04y eOFw xei6 EbO5 CqZd xpCz ayAu
    XUSA pnYg 9UJC fXEa kYWa dRey iV9r x8gv Tz0f 9ZCm qmHc q8v- Yytk BcYY pL_9 PRD0 HT2h _-go
    hXHO 1HFx nrvL PxYR 7ynG cYs9 yAEH ddH7 Jq0E lRbn OHLf EjL4 0IsS rAXP gEGu MMmn lJBH -Lvv
    bJWA IQct bMvj V0iB r6Zq oh8D aUV7 fpkb gGlh 23-L 8PEX spBr VGfY Tz4X SPNL 27UI pTrh LyIx
    aK4r fDmG utyT bX21 FPYi _Uwa n5d2 Eche n3zw RSyw QkLi Nc0a q1Xi 1wS8 UblS jjD8 dUPw NYD1
    p6uu sQkN t_Mt aB9j Bwpc KDc- Jx3r 1INp WDpj q8u0 erth VLcC Jjjn -9Yq lzKK 8_fl i-Ig Wf_X
    bGaF zPM_ WTMv wYXj lze5 fk-7 BAea Lp8f JUDg AfLP Emua uRLx eJaA TfL6 17Gd ooXP HR4s PX4z
    R27C Az6X nzvM 2tVl r4kU V7Yc Oa5O bwu4 eOxy aA-K vfoT sKFV j9O6 6IyN ogsV WsBe ZKUc 826l
    yfot a2dC JdGR 8KoO FZSO ETAV 0lJb SlHN Lj5f cD0r JWT1 Lii- CJpq sv9y V5Hm 0_Ag 6xSA ra-p
    9PaM mflj P8jg BRkg 5APn BOZK x2Ev kGoF Ha6p a4ru jiOf _j22 Xxjd DYgi ymDs npxZ VCwk MiQN
    jVHP tPco HHXL ecJ5 Gdbw VI9a yEgA nat- yQtR FxiC Vtet 3MI- IOFa s7bi 4-Qx S_w6 O3-O xi5_
    qlAL zQ1_ bJga noIs E_o5 HdC4 JQaO qAyy n8pA 2S5G AUml 70Ry FhN3 wfRY 11vc 9MWG QoUi GmA2
    _5Fd CMcH 9-L- nQVV Qg6_ d4pK IvYB Xcwd yBhc YftG FaTO d4Wv 4ATD sXGX -mHl diCO jQBl TeEm
    ZuW8 CO8q PVyQ 1Dul 1sFx wN60 sjiT ioqp 3TR1 2kFV _avs g_04 pR53 RE8Y StlQ gl-B 9wBa GKgs
    uGyA anaj DhPi Iqqq HAGA N3jm 8zjS Gr0j no57 dPq3 BFzw Fb94 NSOj GSTL Cl9k BfQm 9E0l 0I59
    HJBj 4uSA o9wt zrJz ZwL_ hVK9 UsyS Nk5V lLh5 3qfX 51EZ B1Ul RRNR 6xxn vNjc 6MvZ x-y9 dMbY
    lHKu Yqp9 02w8 jZAZ yrsT M5Pi YQ30 Ijq8 UsoG VU9K O_yx KRjn htRy K9qM Islr eDzW rzqW l3Up
    DNvz G9fj 8eLF MFKi tidU _Xp5 vwvi VGCA fkxj 4PJG zmHL rybw p6ue uqNz ZkB6 DAjB 60VB GBtM
    WfZk zXQW TvHx nyd6 C7sd G7uZ jXpQ r5u4 JAVR ghyS H4YH yDFn f11i zJZY irK7 trF5 iLUA qDtP
    8Qk6 AOyb Jo-j qGRk z88b ikAD KtYk FCEh serh 7Ad6 4SqV 3Wyn EilH iqzn TgxZ 6x7E 8DsC Tj2Q
    lZNN IGo9 dEcl dPOg FhFa Y36n JUzM B1vo msDh Ocgl EHyf pyev lbLK vB6d GwlG e5Ui EcEg KyRi
    8vD2 0lEZ mZaz HFCX zY5A V38H 8Ast yMZ4 m9JT gRZx fm5K 9lyH cFow y1-t 2YW4 05hv Peon 8EHB
    QUAf qsg9 Y78A Zduw 6JjY oOJc -dQL aevl qlSu 7qtn JATk UmoA Ceeq SZZX OTxE uwIv 6WNk aW3a
    2GBA mLPN Z8O3 LVhX db78 NyN4 DsP0 OOvX QzgN Pes9 JtlR JvLa cjid i3pj U6Aa 8V4m LsjC kyaY
    6_TF gUKi zdst B-wy ARtY DPbV Yk4h 6snc jpFx aiF1 p3gK PBjp Z73- FlWN n5tx AhnZ UU40 UWp2
    bXY0 KClz 74U8 vmNu 3jes Azdc hoOX cO1X JqtW B9Ij font E7EY 96MC 7mgc 6tpy TE7E nX7E zR7E
    fx6E rr6E n-6E L36E vY6E jS6E cqWE yxWE 4eWE qkWE MDXE 6KXE g3WE S9WE 84VE C-VE JKyD 5EyD
    V9xD F3xD xxxD hrxD VkxD FexD J8yD Z2yD 6qND IwND q3ND 89ND yRND AXND SdND ZDwJ VsvJ l3vJ
    xgvJ BqvJ VXvJ levJ JvwJ 52wJ aZUK oXUK iqUK MjUK C2UK QsUK qDVK 85UK 6rTK ohTK P5mI DDnI
    XFnI rMnI _WnI LYnI njnI zlnI PvnI TxnI 8ZLJ iXLJ QMLJ CKLJ M2LJ 6sLJ YlLJ tHLK BILK xSLK
    tmKK 9oKK JxKK J7KK dyLK N0LK idvK 0bvK aRvK oIvK 6GvK E8uK S6uK gxuK SSwK kJwK j9TL PGUL
    DxTL 37TL rbUL _dUL 7IUL XSUL zPTL vRTL kEFM W_EM IQFM -KFM kqEM 2kEM A5EM CxV6 nM5m fEZZ
    oEAk 0ita Bi6G TYMN yQRx EOQU 5fe2 ksKN Sp_N Q8Iz tl0K QXe_ _oqd tz_H 1gBQ EtQl byTh LNuA
    i6-w hi9Y WWy- nJLz yzk5 Ov53 GMpg A2v- gCbp qQUc A0Ye bwAS Oc1A 8PHX pR1C W3CA j3NU b0Ip
    41kA UtxH YQvk GH50 U3Mr cgs- iJ67 Wolc -0vD CRvT 2wFO n_9U C0G0 nTxp hbaV EqNj -T-U HYta
    XF6Q 4e-c R-z4 2_0t 6rpP rLC_ 69_O pPt3 vK1Y fKNC CkWA 7L_D daWr Kqv8 3hVt 7214 GgX_ pX-Z
    kSLm PokA OwKj Xc-I XQ69 2T8C eFdM 6wfo APjP l-kf VDmR 4KgD ezFD rCf3 qiUU eqRT XKcl bFuX
    NH-E z_4x npVB nB6N 6ffQ ww21 PF9v Fjqi FDHD zLn2 AIk6 P-GL D6ge CVN2 DfKt mH92 bfIc GwSP
    5E-t BO2d v7-V 2dpv PpMq A6lH RL0x LJc1 wZaI OIMa QYYH qDbu AdfY 5bSI cIZD x62h 4CZs 9xzd
    t6BR KOvO FbPa McNl PTbe 3MK2 TfHA UI-a Mkiu 3lPx vN1k es6Y Ibes ASD9 4vWo UP4V iseC _AIR
    LhXa JuqM SMxl 7qnD 2OVy 6LoB LfQA 1s18 a6n2 qw8X 4u4M sjc7 UKV5 vlFf 3L6l 5DbB toKL 8cBh
    TObz iYk_ 8eYY LjhH ZdHv gkwm dvJf nLh9 ydUS o16j YOgg -kfK CsbO P4Id ZiSA tl0n BDgr qHPQ
    qqdP bu6S elMy 6FFn qHOS bjeH yaH0 mMhH mtX8 JI9g yTRB 7qLw tt79 U4KP ha5U Jy-e QDEl GDKc
    62Va C0XY TIUN ic2n RctN 07mM 0q_r AXTl zkvx JZQa bJvU kKgT aMUA -b3Z d_7c Cw7U ADln hg_Y
    leIj LekO 8qrh -4aT YQgv jhkZ vabe IWUM f9I2 j7Ny anjy 7JTk -trN Ld5R 4ZDf lXd6 J1Fl ms-J
    l55u pEhg DL92 hASk 2_5r dT0O gXcx Cuvo S2ui AXiO WfrG o7tr aMeT gUXF WYS4 pQaY qorz VmCX
    nTGF LbRk b4AG 8XmV mxzf 1ju_ QKZw I-PQ v3_R eC20 T5jw wnXS Fj_I AqgY skqj LRMm 4DF9 D_K9
    An3C HR75 wd-h UpHW 4h5C A_Kb 61ml s-IN 6UhL i7mt xlyF aVLA 4xrQ bM_v cWWn ayP7 MdVs NSqV
    DKUg yZSW FhwB _0n0 J0HN uu5t gNjQ jG7g jN0e 3VyR jmzI LsSi XoNy Wyqb _gRu lBPE vaOB MSs7
    Rff9 UPR0 J7mr cUL9 9yVU QG9A 7zLr ocZa LeY3 4Sjg -yzp eXEq 9mtw 78vP 6ki7 C8Ly rd7l ouQ0
    b2AO oHnL JTsR vtz7 _X46 ZbBC Y_U5 KFtY Aury 3aq0 fUti zqWv mGcn RwIY lj7W -sF- Yz0D rcf3
    yNJj Y5C6 qtvK WDPh GvIG FzAA goIR L-6R GnG2 6YHH 2e7N UpiL L5zY 8y-y 3sg9 gWKC 1RTu D8RD
    Ngwa vx1H OFOh rvkA xrJP M3eB XTxO D5E0 Tw0v yn20 xrxt 72kj bT2D b1Y4 ImeO QZbm oYmr 7Hs_
    49q- f1kw 46np T6r6 LqHO 60fI l1sa z2OV 53oe mr-m WxIt hsoI Yp8p iBLe xktJ 68O7 pZ_x 0oQB
    d68j Ie71 1Hii GI7G 4G5D LIzO xUlq sUAQ V9tP vR7f JNla TN6n e5L5 U4QE gv9J -6M- p3VT P31h
    AYw8 j99u QVqH aev6 89kg UYtv lID6 HtIH Dt2l w70R THTB DES9 UJu3 VEp5 j3MD ghh3 DzuG Nsog
    KDw0 jwTa 5m-T Z9xn QxwV X1rx Sql5 ONgK W6Kq cyxU aM97 gDfB P11G CbY_ z83A usXR R4hZ o_TN
    nzgl rKTH cv_o DkyH 0rcK m5o7 sCSf jfNH ONZ1 OkQQ 6L3g 7Ndw dHUH TvlK -Iov Mmb_ 0hJh EeGH
    C2b7 jnZe 9J3f -yw0 tetO xU4A HZhb xV2F Sa9W fUC4 1DNM Fr2b ftZT uWpM K0-9 sxq0 4Dc0 6RoR
    mgLf PgEd WqsJ v1wH 2xca tVjK BxWE Q1-w NS2L tofq SDGg EoP2 NEcL K7u3 vGlP jqJI XRsr luWG
    2YXB uUb9 l238 Bc6Z 9aoB nR4x VlDG gEoi GM5P 0jpU 6k-f Tp7_ q2g- W8yQ bBCe SlEr vNRX StDn
    GLFY XFH_ rhTk 3xgE d06Y G9zG CXVM 3VMv xU5F prEQ DE-0 cees U6pi ffyf 1zhZ Z9Kd ZSZL WRxI
    1gJz FuiK XuKc I-mN -mIx x_hb rlCX _szx B40i Kz2h JrX8 S1LG kI6L OKgD fkDQ _Cxy Lxzf _5BP
    sZAh 81S6 tac4 UdwR f6y1 tUvb yxp0 EBX- TZo6 c7gA hkwy 4r0k bWD7 vlJd VbEZ D2hP KKyH nvPx
    h5IS SuHq 0v6J pX4K I41g 2iaK sA_H K5SQ hLfK Nvc3 8CiN f2gV ZzXc i1ED Dmh5 UVtx VjRC HuEN
    Yh9y em8s eZwE GLAB UAgH T2hn 8cZz ifqb m2Y7 -GWX UnAV s8hl 1nsq cbBn OX6l imyl 6PeP ydGK
    LiMx masZ IocR FC-P Te5F c2Jz 0KNL f0mw g4da POX7 t892 ikIo vwDN 5QMM F3m6 oRZX Qcz7 Mrph
    Fufn eyCl oyqg JiSH xKhq ITJm wQQt CDWn uheY 9pl8 0JP6 TY6a 7KmS Yp38 MlKI ZiDM DrzE NM1I
    KaEK paMB rUdK c_KX Rovg aDpv lO8x okU4 b84L H5cE bEuB tjC6 b5sB Y-oy SrQS 9dQb mEYu a2ur
    S_6o NRQK 9iCU 7Pyn V1D6 rSW4 IQ4U 1Opp UVPT 9lJn IjDe _GgP
  `),
  '!009': table(`
    7P92 rRsJ FXff NhrT 4RPt jcg- FdZE WKId MZH- YEgi E0s2 T0E8 1Rz7 erss bPCw KND5 ugK7 nE2c
    rQk9 XMQD 95uF z1vd OU69 Up03 R4yT RB3_ PE0Y 4LRv piml quft GqnG 4lRP BxzI 8OWs znlc 1tZC
    Olo5 DTEx JBMX uGVu pNzU LM85 IiGp 417p TIjY 5OQS NLyT rH0N Z8C0 U8fs BzSt FPxe gPdk Q3RN
    6LjB Ri92 m0FY IAJG M0q4 sUs3 UkFe acz7 GPCs Rw74 inUQ OhfI XGDd hslh 0b__ c1pk sBuT JSpM
    AnpX uTRt 4ucb ScRH m2An BOwK MwqO sVst 2fu8 Zvdc AWRx Dznz Eewp grDM cneP u31K JIex s3_g
    E3R3 mCmq CwN4 oydX RTtP eo8R jK6h v0Pb ZbLT J_RI 9e7Q Utt2 EDtT loHr hp_s 55ic JA9j 8zKK
    8_kL 50wx J8DQ SaCk H20X qPiA VupU qFZi JFGz eLh1 Ttdm h_8I oWnu p0eG R6DO bfPb lwAE uNbd
    oKzn NpQh L6UV ivp1 fKrR T5Dr tmvL ulPT REXn YwId s6-s ZQHE X99X Ra4J Tc7P kO-N ndDG kJgT
    ui0L W0TG QBLw UYWt xhHn LPis nsr4 b1WI yfIM AYlr 200E nzHW _6_X qgfv hiE_ hwIg AOFJ 10Of
    dp9B 0qIe AgO8 pBeq TpFz kjRb Z9C8 rZkU Uahn juk7 owcs chUO qsPg w25N azcP qg_P 2kLy tLe_
    KQki t1sS xjFb Hneh 87Kp iG83 j4kC wQQR 8WPF ASVf m_DO EUxm 0AtB Monp gDgS 0Fe8 KYAK ShiG
    2kDz ud2T acdJ coOs eX5S fQk5 m0tW YF4I -nMM LFNc ETJs qxsT k65Y Q_h_ 3Iya nLPu Dtnj 7feP
    Cn6f qZ5B gxTA OZam ARLY YA_B Ishp LROU 3Z0S nink 64np URJx JNNP 2gKr 5tBd 7DE1 EvT4 9ahx
    HOQF Ocnj VKMo mtsz K9v6 P_qB UE5v APgL VzqQ qMPC mzqZ nGlx vmzK wwpO M-on f7cl JpqI NEh0
    QCDW dPCi EXKt r-XA sYSL Dx6y x3i5 Dj5r sUJw Recp ihvx KuFx ylxi LlJH ICBL cwMd lCNX 0ZkC
    zqAv mIn4 33jq xIG2 0Qee h0Gn d7SB _Bol uxGp gcCw WpQ9 X5VI un-6 _nZ_ DzTo Wk2R p9gr 8aKa
    cDzh 5WOX Wrez rnLw qgh1 ksxm AL4y DyXE yhHA _umv VNxu KYhZ 3eXn x86a ZBmn iuEF iHeq L6Q5
    L08H STqq kQmX h1Pv t8uj I1fg Ctor PyZX kEHY tdHl hotj s75H BXS5 VIJE MBcS Fj86 bA2E A-LN
    ws8o x40f _q5l bmiQ 3Nnj QpP2 -IS6 qIKW w1xF rFVp dYzG Bz3N fA6k tdtI eX5T jJV3 R7T8 3iKm
    voJl WyV7 dFk5 F8gW XKXn kmOV -J6I cYkQ rl3V nR1J pcBP m-wb zTzR SCV7 Jzcn nkoA LozZ mSh6
    nn-M dJoF IYaU br_T 53Bx Umgf wb78 szLZ Q2VL MGi8 04rp Td9p 2ALH UB9d 6Nwx 13Dx z4kF q983
    qhkC 5gEV OjM2 Afoe qW0x VCak KVp6 41id YlC8 cZau Jpdy KNM7 98e6 oQGq KVRX 78yJ yufc xCPd
    VOqk 1B1J ES6p 7b37 TUMi fg9R 6WpB uVOR 8sXn MnhU WNfH VUrF OfVA 28Xh aqse ZCXA 7e3v T2VV
    skZ0 q7QR j6P2 b-w2 Sgvi krQx tDGY RAjf rRxK qFcN SGhX Lxbd KJUs 5tXO MMGZ _iDB c45u KzKl
    syVa sMkk S_iH oMZC G_BP mN7M Er7k tu1m tF3i 0V70 Ynt4 4Fsy WnaQ ilyA x49t Sny3 Spr4 rTJi
    hW9y AXIQ hH5q s7jc 0n82 zddc -526 kRmd clOB PCmS fYEd kYJj aF-G ZPAt Jigr HQ2H YOl1 hy-p
    EPhL Qhdn eMkE rJ_a 23Da jvho AcXK 4PBB -gm4 VRSq 2Dfq b4C4 5sAh AtFz 1Szk QBkF Hj60 jWj_
    J2R- 3zqv PrJj Lbcw h08R 6hEB sWVK 36hw CM1S iuLv XrXO XGEw 8cQO t67H Libm iP5N 48lw yoPc
    jBWw 8sEf cRin zKH3 IsEJ EDqo s9BM CdiZ _6N2 NjVM w95c yvex WKkm IZX6 opQt o0b_ 9H93 I5P9
    VHAn 14bf o6r5 V9LV hbZJ QfVx fV1W lnLi pqtE UEOL N7GQ -E3m xgvW DBXe yTnd j2Js v4pQ sVDq
    seNt Hhfw kcc8 dLge bXHb FsUY aR98 FiYD zSBe 3Y0N jMcw 1ZBB 0xWR f3JE mIiB LTJm 6B6o wV5R
    5lrF _VpG 3YjD dzeq Pm_x DVlS 2Yfs ZwYa sR_Q 1-lx uRX1 suiS Ptl_ qJTc zvwf bLP7 3mSz veJE
    a1wp KQhp cSQz CuLx Aeep wDbV RwVU _b-9 DRvr DtTO iu5q LQ3m shR8 cwiz Av5d vx1V sNhH NY3Q
    kaZn 2-kc upcx Azbw 1S4n GShm 2Kuj lzNp 6UbJ y3kx mbkB Jt-P NCk6 DzIu CfwP fN3s C-Gn 2Whz
    0NTF gurI vCoW -Rrz 0FDV M4Pe UOMJ 1N2l Z-LD 1250 Dc72 UQz8 ZqJK shBG 6sSS 1KTv bMcc IzXa
    a70D LJXF zQMR JBDw 9Jxg HV_k Eoks Hbuk iiz8 DYlN UuEp 2gCI Xl_v ndKj IMbq uyLB 64m- ZfLz
    keBk JGaq adnq I9Fl 0z52 8HMh WG06 sfbP 9x50 Tq39 RYOu Ukkt EAat Gk_b 87zk BqkU cby- y1HO
    QPwS -tA5 1EoS uPdd 8r9w QHFr 9g42 ktzi A6zR QTWB jfpN L5A_ cFeB t-Qh N5g5 q7Bz 5ZaQ amyi
    epwg ivmi WPj3 DjLR 6E-y ugY2 dxzZ -COz QfbW j1ad BhXi pUiy Hvaf p38e p_R2 WiMl tuRA 1RHH
    cZCK xMyW ORbs 0d-K -j6a BB6A zwnr KajB HiDO m8mZ 0LMZ 2RDe QPep Raa6 3DHU PI2m 7Wdv qN0c
    R3tR NvWo 5Lrw A7Q1 Gfe2 wch5 7euP Axp- xo8r _m5z 4xN9 4DQK QhmT WWbI 92Bn ce36 CwGr or6x
    2Xk6 hh2Y y1mS eLmZ W8d6 iyJI 11IJ fnoq cr1v 0QTr Vb2X PQt1 Ue-6 bkJy PF4f R0H_ OMuy TKsH
    638v zjA6 wHX4 0W-e waY- lxX9 coDq CMyV uazV AEuP zgyA m9FU nXpl iHrf nRve N1xb BWn7 nfN9
    JLOI 7Vwi StAr 5iy- sLa4 AgeL 4xKt DHhl 7o4l kwZb GQnv ezNX zxHo kmYZ Fa7m uJkv cz8k gt6E
    nEPx WqY4 tyDd AgWQ whWz zEus SvjJ 2LaL BTu0 SA-L pn6n 0SvI BdL1 Fm7Q O2IR wIoY tc9X MjUV
    bQOe GsNa ubqT 8jw9 2j11 A_YZ BvwL qSbR bxCo 27CQ GkJj VxI- arc- Jpu8 LJpx QdCb TzDU t9T2
    ABGG xrbT 5ULL k_sw If-C xJ5R K-hy CtGh osZM tsF1 M89Q LABg 6EGI mVqL YJn4 2CUm 1ajN BY1F
    JO3z eZvm HIlR dZbO 0vEo yRbO jhOo PUBr e2vd CUTH foEI qs3X 20Vc W_Iu Kae1 jAxN R8k4 qHPU
    GHRM Vmhu mxvA g6MM ux4S CTF7 axUW 6zNU bZ16 jBiG jvr2 WDg7 vqI7 QNt8 rcgD P0H3 HjRt o2hf
    hrNa cYqp Ey_F u3SU kGTO JmmI YAv7 DtP- dCN_ wHgV _7vz TzIo cA_d Wefr ggnY L1J8 xndj vyMc
    BBMU 3OiK Ni1S 8MD4 TSMC Trpw uI_G d6_y kOwq vO7W FoUS nadI vuOu KPcH 6Csi 4Vet FtqM lNvB
    vrRS O_V9 Jtbs Gomh 82CK J7Oq k0fM TfKj Leo1 Hded 53ZL pCHx -3Q- F08S DlTo 0A-2 Pog4 3u0L
    J6bL __pG oorT aoT5 zZSk tU-b LEW2 s15b d45H esii hA_j 5bH_ GI_V Nyuz kw8L a7wm 5amT GGoO
    Ud3- IxG_ xlWn _mhb E5T_ fBU7 xrh6 yqMU 3upy 89Rs gqr6 Nr28 bUwI 8czL CzGc Wjjs GIfa 3NLX
    hOVa E9o_ l15H qCa8 1bwr fuIR DpFj Vm00 94Oe fv42 v7gP uzHp 6bai Q776 _e3a N1yo OWXy JvuL
    l5Yx NQbL wqKa QOIB YvLS neUK Nbjv yThg t-vS 1QPo CRr_ k5Ji h6RX cI8E PNBn o8Gt ojW5 6wC3
    DtwN hpqB 7YJT HamP 77Kh ap7g _NCV YKsd YNZA OGEi FNQ7 HSCh -R46 IawE paOA 6Su5 rfqB 7we0
    XwRH DnNA Ekmi IZsD 5S5F Ispq OzdA VfXS ErJc uU3H iS8M -32z TYa4 QNPY 3l0e PnMJ g3l7 aWXH
    jCdP K9oX 5FiH ev8O jAw2 yLu2 -70s v5L1 Qsvg vmhe 9K89 fYWn q2cg eBJp i1GQ LL4z onB9 a4PI
    8FTf 0bCZ 1oNk OcT8 -bzq _mMR wr-h qUFN zu05 y0yM 2qN5 PkxW 71Dr cGUS olA2 LthM RnHe 1ae0
    F1-M URvJ VVnR lSUk XzmG d0H9 FJbR izu6 2AYO klXA -KJ9 3hn8 xkVl Io2u NnCO oQht M0B9 Hg2a
    -6nm clpD jtwp vxms DUyw mlkq CAAD vknq 5yeD t8ER vL1t 35xN UrPd F4pX fGMq aqYK g2gC iPBm
    D9x8 vNZa DuxC xD02 7vbt NLLE Hrgz FGYP -3CD 44Ky x7Es F3ZE Or67 H7Kz 8CQh fdpb S-sZ VL45
    u1CG mTEi q96j osYg aZHl cEaC Vmt1 t3-i Fx52 Mg68 aor2 GDEG kFh7 dXnJ C28M vDGA cvKl EELA
    S8i0 uPuB oSuX mlwU 8WCB titm 4tT5 JFiv Wnyt zxWe tPWQ cVmU Vk55 aozl 6bz8 eEF- MPr1 TSLR
    NLMW tzjv Xz_V bQzg N1-C aiC5 5EQ1 6Gzf VGjg 1Iel Cc0M nRpS 7gQT UlZk xZ3w CC2u k30n xnG5
    j-2P 6HVF Ci7o CpND N5HZ qH1c DLuW 7GXQ UZFx j40c akmc UNll PEzx l98Y 3ztD Wvjd 82PI F3Ib
    sXXd 9oRR vpl8 Uzk2 LghP gkdy Kfr2 20H6 Hbmk 6ADm Tffl PZCN GW1V 2s43 iBrm JtFk UZtV q2lr
    Z9hy FMPX YbwU 4uL6 Vrcp TXqk pMve 0QJU MDng k989 0j1b 7T45 qq5V z1bU Tzh7 jkME 8s9Q 0yi3
    nrJU NnYp 7MnT cj_6 MYmK K3a_ y2np GjUX EKxc YpxK lW4U tja0 NYo2 54lt S0an PsYu wFN6 C7WG
    5AW_ yHca jjWq tled FkPc rLI4 zOax XkgD NueP eEab Km5j A2OV xL0G 1_IX C_7A 6Fzq brH2 pN3-
    Itsm 9kFU HfvE hPiM 4yjV n1qx r5Hc qGtl 18Qv RdrL lpaF lzY3 CmIF JY4v _gPr rSP2 dH4J wN1z
    0Rh4 g3v7 dfuw 96Nb BCBE nk8N wZXn P1b7 AGGa TQB2 ARlQ FcKl i7R- mGLQ qcWU TMyt IlXB sBDs
    VoYJ ZCZW K1Vu YPP1 ZiF7 h9Dc GuNL 25gy XQkv xLU_ 9B5l -Tq4 N-7o 7hjW iOEg 4Bg3 VmyY Sue5
    k_CF BnWK o7Aw NHov YzRI u0JS zg30 Egw5 z0eU AMK_ 5CyY MtH9 UsMj XMc- tS7y qkkh Jeip Xsj-
    BMS8 Rkcf vv-V jKAV f_Wt ZQmU tGb5 iW7s Uufw tENz GGcI Zme5 CGyC d6xJ luVJ Lx97 aD7F NFwt
    Wcfs txTz a6Pb bHty FT0Y a6W_ E5lv Geze OLdr ZtBH Vwd9 PJgD xavz X_m0 gxlK fRE1 5cfb wxG3
    WSEN dFOD 04uz 3avw q9eU wo5K juqm zsAU _m5v YAv0 a814 KCgA RUjk kCNo c1WQ Tjrd zMsl RAAz
    UZR7 VCKF BMEc ApCJ -Hr5 4xp5 KiU1 9im_ H2HF tw8k OxwM Tz6x FvlY bIPg SH-y 1mYm tTDP I2KQ
    opMA MwtX EAWl vHXh jHTr CiuP VnDt JNxX lA4R lSJi X4jk 2ZoN ML5F TkW5 dWjl T7ym 3qra Zl_5
    jBSs vwTO g-hm vofX Cbz_ 97-f LEaL s6Zu o0iU E61z cIwK BXT8 TsDE vNUu Ykbw vg9n kWJ2 WUk8
    tcID W41p bqJe pdUy sYAU Nko1 Yioj jIMd 93ud t2Y6 LfYx GdU- z53z _reG pW19 KdBE Hw3V wky6
    7HdJ gx3X ATiA 6iAw B38M smyn D9dW EwMp MVCq -54x bnBw oMMN 0Oqn t72i KhFH x-XM ahyg UKvu
    PSb5 SAcC 8Idr LIHr i62p jwit
  `),
  // the rest of BETA 0.9: the rifle, the glass and the log book of the cape and its 36 keys
  '!010': table(`
    Dndl p64V 6J6v JhUC 1yUC tsUC R-UC B4UC VNVC 9HVC 5YVC JTVC OqmB YwmB mdmB 0jmB -QmB QXmB
    mHmB UJmB O0lB 49lB _JCB TACB n-BB z0BB PjCB 7cCB nWCB rTCB fUBB jSBB AqdA yzdA k1dA K_dA
    4AeA qKeA UMeA
  `),
  // 渡りの支度: 24 items
  '!011': table(`
    GRix ecXv UunR 9nQm wnF7 R9bE -c_e J01A f5Pp t7_- 4M_m Rhjb 7c-F Fg6I 74qn ukAc pVuu 46fV
    42aI NTnW Qpf_ 7z19 iOw5 _AFV
  `),
  // 渡りの支度: 216 items
  '!012': table(`
    teOt DpG4 Ey4z 5S04 d4tb B3t9 0vf3 zO3a _-cS EbSc Z6xj 8UP9 kGuq ztgH afpo 8o55 rJIs eeok
    I8rk 7O7r -bMp AySJ bfjg qJX6 LJy1 tKwG Ibd- Sfc0 KKtq rGlf zm-m mXb6 zzL1 LpmC nmUT 4iby
    bZnx wk4i ztGe 3JLG mXkh RRC6 4hCl jc1p Y2SI 7FNA GMty cY1H 0seH GF5r QHnU jJJn lTof egeL
    6bEJ c7ul PnBr hzOb U5sD asCE FbKm stov dzik Cz7O 1T70 RDKB aZF4 kb0R N8-4 2mLK y3Ri SrRb
    NcSO UEYx MBIX NFvN 649T K1PW IfoK BnC6 rBz2 _R12 wI74 r1dQ 4Os5 4lNx X7Ka 12Bm YmQN H3ZE
    3Sw9 2Xq6 KxcT viFZ mNuF TZms XciN Ybvq ihlT 8xJ2 a3rJ rm06 Bkid 5SYD U_hv E-3A _m9f Hd2K
    QN5u n6U_ 6G_j v7kB U4No GQOx dPPm XPvr 9KBm B4Am PByd r9PC xgs1 -xBV 5yrn 9U38 Gbvo tkHk
    Y3x0 kWiu x1yj l3WS 2Zq9 M6WA SIdn W-dq 3CcD iskj OHuL CM5D eYnt lRzy oAY7 Nds7 PbFV 7YNC
    PkRW aHII mg1z oHh2 _2YC ihCj og01 aXyS SRKz TQXM emJF ggql L95L hFAX EwR9 mKoQ nnFW aS9y
    0b7- x63- AFOH K5CO duDH GmFu 7gEF eMUR okQc G4nF -5Qm Ou6- cPdB lyrv V-VM SC7j 9YU7 ab3k
    SKdm st_a rSKJ tYhm cDDU E9F0 uxU7 e6r5 oIl7 XRx8 HaaY hs0a Piub IoYw t_Km izHm 9fIh Hcr8
    09FW 40tD dTEz Md9y rV3v 1iAt oI3w uBdd 87oy -p5a Cd-j nFGL 4oyG -1B4 87Jw x31R fgmK MBwj
  `),
  // 渡りの支度: 275 items
  '!013': table(`
    5ebk By_o On6U izyl XEAq SeDk Z4Bt odYh YZY2 cgAW oYYs E3df xKEk vck5 JMgH JC3k KIqE zWJZ
    zcl2 4b8c XaZr HTjv Cr4z TcR- gL82 PQlj 0VCb qVX2 qml7 tSGy s__U 4t-U 39wP VV4A 9xEG MSjy
    oqaK kvVx iyOe ZmYS 0ItH hBKS Q3Tn oCiK k1af ulpA H9yb e48k BMss KS-z AYWG AgOr A3HV _3_A
    Xe8d MwIs C6Kw AbS6 46C5 X4vL AFK5 mpia S2Qv cY2q YhQR fJC_ F_Fy PXZ4 Ph_k ZlEK C2WS oLgw
    K3Vj kuXF J4bH c4Vl iSNK 3rD1 xduT KHYL A8DQ hmP0 vdwP muW4 YfMj z9pp q4eg NoyB PL3c WqM3
    kOTs XHTP enGA W0fa K6PY Cyip rtoj 4xqp n2rA Q7vr 367G 7IKN 8cw0 X-jO WANn mfEx 1f9z Erg6
    kc9D T9zN BrNb tlM2 EEz9 k0VH VB3C nbma ptcp V23K SdW9 yRwc EHNv xv_i zuPs NWkC OB1f I5a_
    82tv 3N9P hzEw p7nN Cipb eUbt 0_kf ujlA bn-F Skma bo-D iA4c eVm4 A5Gp JXbW mQgq NsYy fJdG
    FHQh 7SW5 o0cD 4tPe qDwa ssen C8E5 wwzT mq7T pZ7t jezL EwWT 0cPT QOxG NgNL EVnO X87- U08W
    JQ5U 1FE7 L5YB gYKU 74XE k2Tk teO4 2-Xm Sbbt ozWD 2SCC 4pXM 76yq TLC1 3wUS fA4o JmCW o7_g
    5I1n I-Ua ePt4 494X utu2 BuUm xong lTav DGVT li7A cEH_ fcKC eCcR lPv7 Yy9R jQUf 418o jQL1
    cLLW -5Fp BB-t HnHb zfRU Nh4g LHuA JGU0 juTr SKRE PKpD 6Kwo HEtq O30a Pvhy 3ICp Ypsg eUNE
    mbDN bYN3 4NQs G3ix myc_ 1Z1g 0dqd Vrn_ qQh6 aKca 2Atp -2bD ao8x i15e Nrbi JqBI I0zg jbKq
    _kQ8 ROcO XhNy Gmw2 gxqN erQc pYQz 1T0m 0jDC dn7S laAm 4U3c 7eUQ zncS v11l L2ij Uh5F ohaK
    w5A9 msXL VE0X O2O0 Hc6Y DBqk SHki 1Ivv XFm5 Obj3 KXyP NdIa rMOO wDQF ZrQi jIwt qMIo czcu
    KHvJ c7Qj Tk7m sfk4 j_PF
  `),
  // 渡りの支度: 230 items
  '!014': table(`
    DFlG sOKi oprs -SOK LK_b JBD0 qJBm sC8Z ITdS yf8A 63kZ 6iZD CfM2 XZbj gVHz N_KB E7pP 3h0-
    MuWL qcAb LVtI mvrP mjVC ESEw OB6c ITwe Qvod Id7H nX97 Xdwj wiN8 xf9E xI5U -qUx lfAk kdlH
    5jTd KM0t M5uq DCos WWkk q7id dnXt MxBu YvUo dF3d R1Hl v_J1 EpkC t1hA M3j- GKCZ diio u2bB
    IpB2 mzMO yyQY r4pl MiAR v95T acjr 28ME Hi_Q VKjT _cKW CF7k 6YwM dt_w Nw2B 8EJg ZBrE 6fqC
    6F-o 0MKa zc5J u7fw DbTH lfwX p087 DJGz toY- Xugw lysy XOvR DEDs _6gw VG0c L776 Nk-o na_q
    O-Se NQwT dgyH pJ2d rIDR nWxH VPUL 3GRl 8FL2 2QPk pJ97 oIsS 5AqT rtGM 2TYe nbKN 0xzP Z0k1
    aDYm AbKB 6PH4 mlP1 sO9I REX1 GjvQ CJBT DGt1 joFE rdhP K_ic 71lZ tzXN j-wU psYQ j0rV _sRW
    4SuB yEgM skYk yECt kFIQ ouIg 2PLb pqT_ r2vS UgN4 YI8P sn6M KToK MUlF RG1_ Xv2Z JHXK 6KNY
    n-N3 m8L4 Bs2- rart eiD4 mgKh Jbc2 uLtR 8LA9 Dawu loWP oQ8L gwVT rpgL qD1J NiHS HSMX oPZ9
    1Lka pn0g ACDo Bg2g PqLS l6BC 5pma qKPc myWh aJw4 W_vJ 2_ND VACC FILM R2-X ac8o BNCf _ZOS
    jDQt lYsb pdGg HGCG rURr Y0gP GVfF PHpH AuzK Sit7 NO9S j5s9 jEma IQXE mTkF yJwK RXtS zdLP
    Bl5Q w1hz S88U dKTp 1IwN ONbg CI0f 1ocU ThUY DIhe _2nu VPYW aNjg BaKL 6YAc pzI0 eDhb 6hOE
    72OQ H5TS lAZg FkiL cCD4 G65Z VhVF x-Yl XdHM v8Y6 xZnf 0v8Z Tdtq 7fih
  `),
  // 渡りの支度: 255 items
  '!015': table(`
    IKLi bFCk hSU5 cxBP vrjy g1oO YKLK E_KK Otwv tLT2 tVz4 xm48 rG7p h0lr X9_U 4K5G VMSI 6F4V
    cN8- 3zY- rogr -i7q iKDy wNCb boO_ Dgrk aCv9 8fCQ TXkn VVTz B0uB zi3L ovQ7 tixQ ApI9 Fa5f
    1d70 96lb eucE ybGi YFXr 7GXd la1t oFro 5Geh WOSm ltZm jm5f eJKt wTcz -cUr CZYt dL4d vsqU
    Yke3 28aN IQAy JGWr eaYt _ysx O8Bv JQ8t pGfi jSWM pldv YmZd 7wT0 SZHA zGkZ zcWJ dXNw LEfU
    E0rf SboS zI6s HjCU afYw N8Sq K3iW BVWz HeyE YPQQ LOd7 3JAZ cpRb R0hT 9g8j Nv3R bzTr riR4
    _YH_ lbHH _dwC Qt6T WZ2q QFQ2 QG2i T_p0 79YJ Onb6 04Wt kksD XUbg mVtu T0r4 tw37 Z__V M9rk
    gcGr 5AqY 4hUV vFnh kaWw 5X8f Z8Gc d9G0 XVJU S_7e oZoR 51-f 5Et3 HnnD rFyV 5VPm CQAa GKqL
    3nYl -g4M J4xJ 7X2S Ma2d YhSg 6ic5 wdOQ PdoM cvzF GpJd 8pTK maDi _p7F HzuH 1BLp cu4A vEEy
    AeLy tC1R 6JpB YZ4r YkAa Gwmp KkRe OZx9 ru9V bZWp ApfS -qG9 3OBK G4ep pSE2 whxE qz7f -lKe
    ReoP zdg3 Ktpg 7SYA l5aY Bs60 Rxxa PNwk td9D vtvd RyF0 arro Lk8m uOGI qglm fNzX HdbJ kVgz
    43x5 yNb8 _rzH jVdo eyLu WsVa 6mt- 6r8F 35d7 1W-g dOMt GRN4 Hnsk HFLh O4qN abWp 3yxT M99C
    wH_2 i0eM QRGe -rCN H-0y fail gbOi kGbf Tkig 8sI9 vN-Y 7to3 Z46p AiS_ ku-b 0RWp EiKH a_ai
    9UHT WDxO kGqB 4X9P 3VNZ en_l BVHo NT87 KHcq B8li 8o1f Zdfr ITFs 2FoS MbM5 B7LQ wNPL levk
    309l 47tK V3kI uB92 NeqY FL60 Z4Xo bxJX wBoh ykKM R2Vv -qKR CuM5 H5_g w99p 3QAt xG8A 5SHl
    ypzM pmwQ qhue
  `),
  // 遠凪環礁: 5 items
  '!016': table(`
    8v8p 0MBt eY8Q DCg1 6rY-
  `),
  // 潮の記憶・鴎崎: 16 items
  '!017': table(`
    X3j_ OeXj FhC9 sIW1 gvWv FlWV 6Ktg yjIf zENs lsKI 8r1z q21q EY0m oPxH Arjj bCz6
  `),
  // 海岸の秘宝: 30 items
  '!018': table(`
    FUEX AjBu YkPl zt4Y wjGc bdv- uxs3 ra8l n8H0 LJyO 4H21 cR6F 7Pqh cqej tbjY jDhq y2cQ mvHo
    8uFq crcK Jpd_ MY-P MKgc bZv6 nmN1 mec9 8pI0 1fBj t_eM Ipoo
  `),
  // 水上保管庫: 12 items
  '!019': table(`
    fK3B DWb8 irCw 27EE RMYO LoDx cZB5 q1le MvNt r4JK NgKC TUtZ
  `),
  // 沿岸市: 3279 items
  '!020': table(`
    dMES RfES hZES d5DS NzDS pGES pAES tFFS 9_ES dGMS RVMS BTMS dwLS tqLS J8LS J2LS N_MS 90MS
    hLNS RBNS 9hMS tfMS pyMS JoMS NkKS deKS RzKS htKS dNKS NHKS pYKS pSKS tZLS 9TLS BlLS ayfR
    k5fR 6mfR IsfR yMgR kSgR y_fR AFgR 6lgR UrgR EmkR 6VkR obkR y7kR EBlR yskR gykR 6SlR UYlR
    aHlR oMlR CtlR UzlR ihlR wnlR aEmR kNmR 64lR I-lR yemR kkmR yTmR AZmR 65mR U_mR aqmR L1xQ
    _sxQ jqxQ XgxQ DexQ vVxQ bTxQ 3IxQ LBxQ f_wQ _5pQ DwpQ XqpQ jkpQ PfpQ bZpQ 3TpQ rNpQ fEpQ
    z-oQ n4oQ TzoQ PtoQ 7noQ nhoQ LhrQ _erQ jUrQ XSrQ DIrQ vBrQ b_qQ 32qQ LxqQ frqQ zlqQ EVNQ
    WfNQ ohNQ -rNQ E-MQ 2BNQ gLNQ ONNQ UhMQ GrMQ WsIQ I2IQ -4IQ kMIQ 2WIQ AZIQ ujIQ U3HQ m5HQ
    IAIQ eKIQ UeHQ mgHQ wqHQ OtHQ EBHQ WLHQ oNHQ -XHQ EoGQ 2xGQ g3GQ O9GQ URGQ GXGQ ocGQ B3oP
    RtoP dApP 1-oP 5NpP JKpP tYpP lXpP RBoP h_nP R2gP dLhP 1FhP 5WhP pQhP NihP FchP RKgP BEgP
    9ZgP lTgP ZlgP JfgP NwgP 1qgP BjiP RdiP duiP 1oiP 59iP J0iP tKjP lDjP RxhP hrhP 98hP Gv3O
    w23O -j3O sp3O WW3O Ic3O uK3O 8Q3O 2i4O go4O wv_O -Y_O Mj_O WM_O oW_O OA_O 8J_O 2bAP AiAP
    ePAP sRAP mCAP IFAP O2_O c4_O GD-O wI-O -39O s99O Wo9O Iu9O uc9O 8i9O 20-O g6-O ep-O HPTO
    7JTO vDTO b8SO HoTO TiTO _cTO TVTO 3CUO b7TO 72XO PwXO bqXO nWYO TRYO _LYO TFYO 3xYO boYO
    PiYO 7cYO 3IZO jCZO f9YO D3YO HjZO 7dZO vXZO bOZO H6ZO T0ZO _uZO TpZO 3UaO bPaO vJaO IvuN
    a1uN s8uN yCvN AIvN SOvN 8VvN KbvN IhvN 6ovN as2N My2N y72N gB3N SH3N 8M3N qS3N ob3N 6d3N
    Mk3N iu3N ww3N C73N c93N qH4N ID1N aJ1N sO1N yU1N Aa1N Sg1N 8p1N Kv1N I11N 661N sA2N lX-W
    VR-W Ji-W 5d-W l99W 139W BL-W RD-W 1k9W Fd9W V_CX pQDX 5KDX FqCX 1kCX h5CX RwCX 1TCX lNCX
    peCX ZZCX 14BX lyBX RECX B-BX lrEX VhEX J0EX 5tEX lREX 1LEX BfEX RXEX 12DX FxDX JCEX i2ZW
    M8ZW CpZW wwZW qOaW 8UaW 6DaW oJaW yEZW sKZW s2hW ijhW wlhW KFiW 8PiW 64hW IDiW y5gW MAhW
    StgW g3gW KXhW cZhW aKhW oMhW iIgW MOgW C9fW wCgW qggW 8qgW 6XgW odgW yWfW scfW SLfW q4Lv
    0-Lv KrLv YxLv iRMv UXMv CEMv QKMv qqMv EwMv 03Tv qiTv YoTv CLUv UNUv i9Tv QDUv KgUv kqUv
    qXUv 4ZUv S5Uv kDVv ysUv A3Uv qKSv 0QSv K_Rv YFSv ilSv UrSv CWSv QcSv q8Sv ECTv KxSv b4du
    P2du ztdu nrdu Thdu _Ydu rWdu nNdu 7Ldu PAdu vEZu zCZu H4Yu T2Yu _vYu LlYu HjYu 7YYu vWYu
    DMYu 3FYu jDYu f5Xu L3Xu 3sXu bqXu PgXu zZXu nXXu TNXu _KXu rAXu n9Wu 73Wu PuWu joWu UY5t
    mi5t 4k5t Ot5t 0A5t mK5t QM5t -X5t Eq4t 2t4t Goxt 4xxt u3xt 0Lxt GRxt QXxt -cxt kwwt 22wt
    Y8wt uFxt kZwt 2fwt Alwt erwt UKzt mMzt 4Wzt OZzt 0uyt m0yt Q6yt -Dzt EUyt 2dyt Yjyt x5Ut
    B2Ut NFVt lDVt pWVt 5MVt 9jVt VYVt BKUt RAUt hEQt tbQt FRQt JkQt 5dQt 9wQt VuQt hYPt RWPt
    NlPt 1iPt pxPt ZvPt dCQt F4Pt xpOt BgOt N1Ot lvOt pAPt 56Ot 9PPt VGPt B0Nt RuNt tDOt 2Zws
    gjws uMws cWws GDws 4Kws -3vs M5vs mPxs QRxs Aoos OXos cdos mLos 4Ros -8ns sCos GUps Qaps
    uIps 8Ops 29os YDps euos s3os 2Jqs gPqs u6ps cAqs Gvps 40ps -jps Mpps m7qs QBrs Osqs XU_r
    LO_r _I_r rC_r 3u_r Dn_r vh_r jb_r nHAs LAAs rHHs _BHs L4Gs 3nHs jdHs PbHs DTHs H9Hs r6Hs
    fwHs LuHs HaIs zTIs vJIs THIs XmFs LgFs _aFs rUFs 3AGs D7Fs v1Fs jvFs nbGs LSGs fMGs Y0ar
    q7ar 8Bbr CHbr QNbr iUbr Mabr agbr 4nbr qtbr Kofr 8ufr i0fr Q9fr CDgr sJgr aOgr 4Ugr Kagr
    cggr ypgr Avgr S1gr s6gr 6Ahr YGhr qPhr 8Vhr Cbhr Qhhr imhr Mshr ayhr 47hr qBir cHir 1aq0
    lUq0 Zpq0 Jjq0 VCq0 l8p0 ROq0 BIq0 lpp0 1jp0 FPy0 Ziy0 pby0 V4x0 F2x0 RFy0 hCy0 Fjx0 1Yx0
    5vx0 plx0 FKx0 1Dx0 hWx0 RMx0 1sw0 lqw0 Z5w0 J3w0 VUw0 lOw0 Rgw0 Baw0 l9v0 13v0 5Iw0 S7F0
    8CG0 yvF0 g1F0 6VG0 MaG0 qIG0 YOG0 iJF0 cPF0 8xK0 ycK0 AiK0 6CL0 sIL0 K3K0 Y9K0 C2J0 c8J0
    iqJ0 wwJ0 aRK0 sWK0 qFK0 4LK0 SPM0 8UM0 yDM0 gJM0 6lM0 MsM0 qaM0 YgM0 idL0 cjL0 COL0 Tbhz
    nVhz LOhz fIhz rChz 38gz D1gz Pvgz DNiz XHiz HPpz rEpz fCpz L4oz 3xoz jvoz vmoz jHqz X9pz
    L7pz _wpz rupz Hkpz zdpz vbpz Tvnz npnz Lgnz fanz rUnz 3Onz DJnz PDnz Dhoz Xboz rVoz s78y
    eB9y wI9y mO9y 8i8y Oo8y Yu8y m18y Mt9y -09y euBz w3Bz G9Bz 8RBz uXBz YcBz GiBz sdCz -jCz
    ApCz WvCz cDCz uICz 4OCz WUCz sPDz eVDz waDz mgDz 80Cz O6Cz YADz mJDz MBEz -GEz gMEz 53Ly
    ptLy VDMy N5Ly xMMy hKMy 1ZMy dWMy ZlMy pjMy JBHy VSHy tMHy xhHy BYHy 1uHy dnHy Z7Hy JxHy
    FEIy t9Hy hQIy ROIy FdIy 9aIy 5jFy pdFy VvFy NpFy x6Fy h0Fy 1JGy dAGy ZVGy pPGy lgGy udqx
    4nqx GRqx Ubqx eGqx wIqx G6px 09px uupx Ywpx 40lx mhlx Uolx eVlx wflx mIlx 0Slx O8kx YGlx
    Wzkx k1kx -mkx Apkx Wakx kckx uJkx 4Tkx G9jx UHkx ewjx w6jx Gkjx 0tjx uYjx Yejx WNjx f8Fx
    z6Fx HzFx TpFx vUGx bSGx HIGx LGGx _OFx DHFx zB-w n79w Ty9w Pe-w bY-w nS-w rM-w _V9w jP9w
    XG9w DA9w Ps9w 7m9w Xh9w Lb9w fq_w zk_w Hf_w TZ_w vGAx b8_w H6_w Lw_w _4-w Dz-w Xt-w g4Uw
    S-Uw EEVw qLVw YRVw KXVw 0eVw ikVw wGUw iMUw S0cw k-cw KBdw YLdw qNdw 0Xdw Cedw w_bw CGcw
    UIcw qScw 4Ucw Kfcw khcw yrcw gKbw SQbw EWbw qfbw Ylbw Krbw 0wbw i2bw wYaw ieaw Ukaw N5t5
    d3t5 RKu5 hAu5 dgt5 Net5 ptt5 prt5 tsu5 9qu5 dFp5 RYp5 BWp5 d1o5 tvo5 JDp5 J7o5 NCq5 97p5
    hOq5 REq5 9kp5 tip5 pxp5 Jvp5 Npn5 djn5 R0n5 hun5 dOn5 NIn5 pdn5 pXn5 tao5 9Uo5 Bmo5 aZJ5
    kgJ5 6NJ5 IXJ5 y3J5 k5J5 yqJ5 AsJ5 6MK5 UWK5 ErB5 6WB5 ocB5 y8B5 ECC5 yxB5 g3B5 6XC5 UdC5
    aIC5 oRC5 CuC5 U0C5 iiC5 woC5 aJD5 kOD5 69C5 IDD5 yjD5 kpD5 yUD5 AaD5 66D5 UAE5 avD5 Leb4
    _Zb4 jTb4 XNb4 DHb4 v-a4 b4a4 3za4 Lsa4 fma4 _Gg4 DBg4 X7f4 j1f4 Psf4 bmf4 3gf4 raf4 fVf4
    zPf4 nJf4 TAf4 P6e4 70e4 nue4 Lwh4 _ph4 jnh4 Xdh4 Dbh4 vQh4 bOh4 3Hh4 L-g4 f4g4 zyg4 E-23
    WE33 oK33 -Q33 RNw8 9Xw8 VZw8 ptv8 Z2v8 N4v8 1Cw8 x5w8 BDx8 R808 9C18 VJ18 Jd08 Zj08 tp08
    1v08 xo18 hu18 d118 F718 JP18 5V18 tb18 Fi18 ha28 Rh28 9n28 Vt28 pB28 ZI28 NO28 1U28 xN38
    BT38 dZ38 mrU9 QiU9 -YU9 sWU9 mNU9 4LU9 OBU9 c_T9 2ZV9 gXV9 QZc9 -Tc9 MMc9 GGc9 4Ac9 u6b9
    czb9 2Sd9 ALd9 eFd9 s_c9 25c9 Yyc9 usc9 8mc9 m7a9 Q0a9 -ua9 soa9 mha9 4ba9 OVa9 cPa9 2tb9
    gnb9 egb9 nvF- L1F- PgF- TmF- 3GG- DMG- f7F- rAG- X6E- rDF- r899 vp99 Tw99 3P-9 jV-9 fD-9
    LJ-9 XE99 LK99 v389 j989 Hd99 zj99 _Q99 rW99 nb_9 Lh_9 PO_9 TU_9 30_9 D6_9 fn_9 ru_9 Xo-9
    rv-9 Pc-9 4Pq- qJq- Mbq- aVq- g0p- Svp- cAq- y6p- Yap- KUp- OorH UbrH mdrH I9rH eHsH UyrH
    m0rH AUsH uesH uawH UFwH GPwH ovwH exwH UcwH GmwH gGxH OIxH E7wH 28wH oexH -kxH ESxH WYxH
    w3xH O-xH UrxH mxxH IRyH eXyH UEyH mKyH AqyH uwyH kdyH zHQI n9PI rSQI fIQI 7oPI nmPI T7PI
    PxPI D0QI XyQI H2XI LJYI fDYI 7jXI HdXI TwXI vpXI jvYI XoYI L7YI _1YI bVYI 3PYI DiYI vcYI
    zXWI nRWI rkWI feWI 7-VI n4VI TLWI PFWI DKXI XEXI rWXI eJZG MPZG 2VZG gbZG uvYG c0YG G6YG
    oAZG -UYG saYG sgUG 2mUG AsUG OAUG cGUG mNUG ITUG -nTG MtTG m0TG w6TG OOTG 8UTG WaTG ohTG
    e1SG M7SG 2BTG gHTG ubSG ciSG GoSG ouSG -CSG sISG GPSG tp9G lg9G 5a9G JU9G dO9G 1J9G BD9G
    R98G t08G 1u8G Fq1G 5j1G pd1G dX1G 1Q1G hK1G RE1G N-0G 130G Zx0G Jr0G 9k0G le0G RY0G BS0G
    tV3G lO3G 5I3G JC3G d82G 112G Bv2G Rp2G ti2G 1c2G ZW2G 8iDF hWLA VoLA 9lLA ZFLA p_KA 1QLA
    NLLA BSMA xLMA BHQA VaQA 9QQA ZwPA JuPA 19PA t7PA h8QA x6QA FIRA dGRA 5nQA JcQA FzQA tpQA
    RyRA hoRA V-RA 91RA ZVRA pTRA 1mRA NfRA BgSA xfSA lsSA RUa_ Bea_ 1Ia_ lSa_ Jza_ 50a_ 1na_
    lpa_ BKb_ RQb_ hsV_ 1fV_ FgV_ pBW_ 5LW_ 12V_ F_V_ hYW_ RhW_ FMW_ VWW_ p3W_ Z4W_ FrW_ 1tW_
    RGU_ BIU_ 16T_ l8T_ JfU_ 5mU_ 1TU_ lVU_ B0U_ R-U_ loU_ sA5- 664- Y04- Ku4- 8n4- Sh4- Ab4-
    yU4- sO4- aI4- 6P0- YF0- q8z- 86z- Swz- gvz- ylz- Mjz- aZz- 4Qz- KOz- cEz- iDz- w5y- C3y-
    suy- 6ky- Yiy- KYy- 8Xy- SNy- ALy- yCy- s4x- a2x- 4tx- _gU- LnU- XtU- jzU- vHU- zNU- HUU-
    -rwx Uiwx mcwx YLxx OBxx 0-wx m0wx A8vx e2vx -6rx U0rx Gurx Yasx uVsx 0Psx GJsx gOrx eIrx
    ECrx 29qx 4prx ujrx Edrx 2Urx Qcqx -Xqx UQqx mKqx Y3qx Oxqx 0oqx miqx Aqpx ekpx kepx zRMx
    nXMx TdMx _iMx roMx ntMx 73Mx P-Mx DcLx 3lLx HeEx TkEx _rEx LxEx H3Ex 7-Ex vEFx jmDx 3sDx
    DyDx f4Dx r_Dx 3FEx bLEx vSEx z9Fx nDGx TJGx _QGx rWGx ndGx 7jGx PoGx DKFx 3RFx jXFx uODz
    cFDz GaDz 4QDz -lDz McDz GxDz QvDz u8Dz 86Dz hWWY 9cWY FiWY J2VY Z8VY tDWY FJWY BdVY xjVY
    BFbY 9LbY lRbY plaY ZqaY NwaY l2aY hKaY xQaY dZaY 1faY pzZY 55ZY N-ZY VEaY RjcY hocY 9ucY
    F0cY JIcY ZOcY tXcY FdcY BxbY x3bY d8bY Wv6Y Ap6Y -j6Y sd6Y WW6Y 4Q6Y uK6Y Pzwd j5wd X-wd
    LSwd fYwd rewd 3kwd zfxd vlxd vEsd DKsd XQsd rkrd frrd Lxrd 33rd zwsd P2sd T8sd nDtd rXsd
    _dsd Ljsd nqsd DZqd Pfqd jlqd Xsqd LAqd fGqd rMqd 3Sqd zLrd vRrd TYrd Axhe Wvhe 8mhe Oche
    Yahe mRhe sPhe eFhe wnie Gdie Wame 8Tme uNme YHme GBme M5le e3le wSne mMne cGne OAne 45me
    Wzme Mtme -mme AFoe W_ne 84ne Oyne Ysne mlne sfne eZne w3oe Gxoe croe FRGf tbGf hGGf RPGf
    1oGf dyGf ZcGf JmGf VjFf NlFf NQOf B9Nf RDOf 1jOf dpOf ZWOf pdOf VXNf teNf xLNf BRNf lxNf
    93Nf 5kNf JqNf FlMf trMf hYMf RfMf 1-Mf dENf ZyMf J4Mf VzLf N5Lf xmLf Gxqf 0vqf u8qf Y7qf
    Gaqf UQqf elqf wcqf WDqf k6pf 0avf Otvf Ynvf mHvf UBvf eUvf wNvf Wuuf Eouf O7uf 40uf WVuf
    EPuf -huf gbuf GFxf 0_wf uSxf YLxf Gswf Umwf e5wf wywf WTwf kMwf ufwf fMVb DWVb 3YVb bhVb
    PrVb 7tVb n3Vb T4Vb _fUb TgUb jDab 3Jab bQab vWab 7cab Hjab Tpab _IZb TRZb nXZb 7dZb PkZb
    bqZb 3wZb D3Zb fibb Dobb 3ubb b1bb P7bb 7Bcb nHcb TOcb _vab T2ab H8ab Ms5b ir5b wh5b Cf5b
    8L6b qB6b o45b 625b s_4b y14b CgBc waBc iUBc 8ACc K5Bc IzBc 6tBc M0Ac yuAc goAc ShAc cNBc
    KHBc oBBc a6Ac MCAc i7_b w1_b Cv_b 8bAc qVAc oOAc 6IAc sP_b yJ_b AD_b 50qc J6qc Vpqc luqc
    Rdqc Bjqc 1Oqc lUqc ZCqc JIqc pDjc Vxic F3ic Rkic hqic 1Xic Feic ZLic pRic l-hc 1Eic Byhc
    R4hc llhc 1rhc 5ikc Jokc VVkc lckc RJkc BPkc 18jc lCkc Zwjc J2jc Fjjc KNMd 4EMd iZMd cTMd
    CkMd wfMd 6wMd sqMd K_Md Y5Md 4NEd CjEd cZEd iuEd wkEd 65Ed MwEd qGFd YAFd STFd 8MFd yfFd
    gZFd asFd MmFd K5Fd 4yFd iFGd c_Fd CSGd wLGd 6eGd sYGd KrGd YlGd S4Gd bz5Y 355Y L_5Y fF6Y
    jZ5Y Xe5Y Dk5Y vq5Y 7-4Y nE5Y 3K1Y rQ1Y fW1Y Dq0Y Xw0Y j30Y P90Y 7R0Y HX0Y re0Y _k0Y z4zY
    H-zY TE0Y vL0Y bfzY 3lzY LrzY fxzY jFzY XMzY DSzY vYzY 7syY nyyY L5yY oTeZ eKeZ EEeZ 2-dZ
    g4dZ OzdZ EtdZ WndZ oedZ -YdZ eUWZ kNWZ 2HWZ ABWZ u6VZ k0VZ WuVZ IoVZ -hVZ UbVZ GVVZ wOVZ
    uIVZ UCVZ G8UZ o_XZ e4XZ EyXZ 2sXZ gmXZ OfXZ EZXZ WTXZ oMXZ -GXZ UAXZ w0N8 GyN8 spN8 -nN8
    IdN8 WbN8 8SN8 uIN8 gqO8 2gO8 mpV8 MiV8 -cV8 oWV8 WPV8 8JV8 ODV8 AhW8 2bW8 sVW8 eOW8 IIW8
    mCW8 c7V8 O1V8 wKU8 GEU8 s9T8 -3T8 IxT8 WrT8 8kT8 ueT8 g8U8 22U8 MwU8 1Uy8 ddy8 RIy8 BSy8
    lzy8 t0y8 Jny8 5py8 Fmx8 9ox8 dM38 R528 h_28 Ff38 Nl38 pS38 5Y38 lT28 9Z28 BH28 RN28 1s28
    Nz28 Jg28 Zm28 1q48 dx48 Re48 Bk48 lD58 tK58 J348 5948 F438 9-38 hr38 W0W9 EyW9 -HX9 o9W9
    2dW9 EbW9 OoW9 gnW9 GGW9 U8V9 kpe9 -8e9 I1e9 2We9 kQe9 uje9 Ace9 m9d9 U2d9 eJe9 IDe9 mkd9
    Udd9 Owd9 wqd9 WKd9 EEd9 -Xd9 oRd9 2xc9 Erc9 O-c9 g3c9 GYc9 USc9 elc9 PXB5 zZB5 njB5 LkB5
    _uB5 rwB5 X5B5 DDC5 PhA5 DrA5 zSJ5 HYJ5 rfJ5 _lJ5 LrJ5 XxJ5 j4J5 vZI5 jgI5 3mI5 LsI5 fyI5
    r5I5 H_I5 TFJ5 PnH5 ztH5 nzH5 L6H5 _AI5 rGI5 XNI5 DTI5 P1G5 D7G5 3BH5 8by5 SVy5 gMy5 yGy5
    Myy5 6sy5 Ymy5 qhy5 cpx5 igx5 Scq5 AWq5 yPq5 s7q5 61q5 Yvq5 Kpq5 cwp5 Cqp5 wjp5 idp5 sJq5
    aDq5 48p5 q2p5 8Hs5 SBs5 g6r5 y0r5 Mgs5 6as5 YUs5 qNs5 cVr5 iOr5 wIr5 J7W6 ZBX6 lvW6 11W6
    BgW6 RmW6 lVW6 VaW6 JJW6 5PW6 ZSS6 F_R6 1GS6 hzR6 R5R6 FmR6 VsR6 paR6 5gR6 1NR6 FTR6 RAR6
    hHR6 10Q6 F6Q6 JnQ6 ZtQ6 lbQ6 1hQ6 BOQ6 RUQ6 lBQ6 VIQ6 J1P6 57P6 1oP6 aQ46 IK46 yc46 sW46
    Sr46 Al46 K246 8x46 6C56 I846 ocz6 yvz6 Mpz6 S8z6 g1z6 qI06 8C06 6V06 oP06 ii06 Mb06 Cu06
    wo06 q706 c006 a-x6 I4x6 yKy6 sEy6 SXy6 ARy6 Kky6 8dy6 6wy6 Iqy6 C9y6 L2l2 H8l2 bCm2 vLm2
    Tfl2 Hll2 zrl2 fwl2 rFl2 XKl2 nFe2 bMe2 PSe2 Tmd2 nsd2 zyd2 f5d2 LNd2 XTd2 7Zd2 Pgd2 D0c2
    X6c2 jAd2 _Gd2 Lkf2 Hqf2 bwf2 v3f2 TLf2 HRf2 zXf2 fef2 rxe2 X4e2 7-e2 4WK3 uQK3 ULK3 GFK3
    w_J3 e2J3 0wJ3 GqJ3 YkJ3 ufJ3 OiF3 UcF3 mWF3 wQF3 eJF3 0DF3 m9E3 Y2E3 OwE3 kqE3 WjE3 AdE3
    -XE3 kRE3 WKE3 4EE3 u-D3 U3D3 GxD3 wrD3 ekD3 0eD3 GYD3 YSD3 uLD3 EFD3 NX43 VZ43 pE43 5O43
    RBts dsss t1ss Jgss Jqss tVss dess Rtts h2ts Rxxs dexs Nkxs pRxs pXxs NFxs dLxs Rdys Bjys
    9Qys tWys pDys JKys N3xs 99xs BPzs RVzs dCzs tJzs J2ys J8ys tpys dwys RB0s hI0s 91zs CfRt
    wVRt 6qRt UhRt a2Rt IsRt yBSt k_Rt ypQt gnQt wOZt 6hZt UaZt atZt onZt y6Zt EzZt yiYt AbYt
    auYt koYt 67Yt I0Yt CHZt UBZt CvXt wpXt 68Xt U1Xt aIYt ICYt yVYt kPYt y9Wt g3Wt aJXt H_jr
    7Bkr vLkr TMkr HWkr zYkr fhkr Lrkr 3tkr b3kr 7wor P3or T9or nDpr zJpr fQpr rWpr 3cpr bjpr
    Pppr jvpr X2pr D8pr _Cqr rIqr HPqr 7Vqr vbqr Tiqr Hoqr zuqr f1qr L7qr 3Brr bHrr vOrr EfIs
    aVIs oMIs 6KIs E2Is ysIs grIs yhIs UNJs 6LJs aNQs IHQs 6BQs ktQs ynQs AgQs yaQs UGRs 6ARs
    I5Qs azQs UfRs iZRs wTRs CMRs EvOs apOs oiOs 6cOs EIPs yCPs g7Os y1Os UhPs 6bPs oVPs 9YIv
    leIv ZMIv JSIv tzIv l4Iv RnIv BtIv dKJv 1TJv FxDv ZeDv plDv NEEv FKEv R3Dv h-Dv ddEv 1kEv
    5REv pXEv N2Ev 19Ev hqEv RwEv 9GCv lMCv Z6Bv JACv tfCv lmCv RTCv BZCv d4Cv 1_Cv 5sCv Oc5v
    8a5v 2v5v gl5v -F5v MD5v WQ5v oP5v uR6v cI6v 8H-v 2a-v AU-v -09v su9v WB-v I79v OA_v c6-v
    mM_v wG_v en-v sg-v mz-v It-v Oy_v 8s_v 2__v g5_v -Z_v MT_v Wm_v of_v ulAw ceAw GxAw bjCu
    3oCu ruCu f0Cu DICu XOCu jXCu PdCu 7xBu H3Bu 3x6t L36t f96t jR6t XY6t De6t vk6t 745t n-5t
    LF6t _L6t zf5t nl5t Ts5t Py5t bP8t 3W8t rc8t fi8t D27t X87t jD8t PJ8t 7d7t Hj7t rq7t IDnu
    e9mu k3mu 2xmu Aomu uimu kcmu WXmu IRmu -Lmu ePiu EJiu 2Aiu g6hu O0hu Euhu Wohu oihu -chu
    UVhu mPhu wJhu OChu U8gu m2gu Ivgu epgu kjgu 2dgu AWgu uQgu kKgu WDgu I9fu -3fu Uwfu 5Dnx
    pFnx Vwmx F6mx Rlmx humx 1Zmx Fjmx ZOmx pXmx J_ux Vqux lwux Reux Bkux 1Sux lYux ZFux JLux
    F4tx 1_tx hstx Rytx Fftx 1mtx 5Ttx pZtx VGtx FMtx R5sx hAtx 1tsx Fzsx Zgsx pnsx lUsx q9Uy
    43Uy CIVy cCVy iUVy wOVy 6jVy MdVy quVy YpVy 4IQy ibQy cUQy CnQy whQy 60Qy suQy KARy Y6Qy
    SNRy 8HRy yaRy ATRy amRy sgRy qpOy 4jOy C2Oy cwOy iCPy w8Oy 6PPy MJPy qcPy YVPy SoPy xq4e
    hg4e t14e Fs4e JB5e 5_4e 9M5e VL5e h03e Rz3e BR9e Nk9e ld9e pw9e 5q9e 999e V39e Bl8e Rf8e
    tx8e 1r8e J-8e Z48e dL9e lE9e x8-e h2-e tJ_e FC_e JV_e 5P_e 9i_e Vb_e hK-e RD-e NW-e Yi-c
    Ko-c 8u-c i0-c Q9-c CD_c sJ_c aO_c 4U_c Ka_c q75c 8B6c CH6c QN6c iU6c Ma6c ag6c 4n6c qt6c
    cz6c y66c gA7c SG7c MM7c 6T7c YQ4c KW4c 8c4c ii4c Qp4c Cv4c s14c a84c 4C5c KI5c cO5c Xqvd
    rhvd _fvd LVvd 3Bwd j_vd P2vd Dsvd HYwd rWwd LR0d _K0d rE0d 3w0d Dq0d vj0d jd0d nJ1d LD1d
    f90d r20d ni1d zc1d PW1d TQ1d X81d r11d _v1d Lp1d 3V2d jP2d PI2d DC2d Hu2d ro2d fh2d Knvg
    0tvg qYvg Yhvg C-vg UEwg izvg Q4vg KZwg kewg 00ng King Yong iHog UOog C7ng QBog qgog Enog
    KUog 4aog S6og EApg ytog gzog KTpg 0Zpg qGpg YNpg Cspg Uypg ifpg Qmpg KFqg kMqg q5pg 9HUh
    tBUh hSUh RNUh NsTh dmTh Z4Th 5yTh d5Uh NzUh NRPh BkPh RePh t_Oh d4Oh ZLPh 5FPh dKQh tEQh
    xXQh BQQh txPh 9rPh 5-Ph Z3Ph 9zNh ttNh hAOh R5Nh NaNh dUNh ZmNh 5gNh dlOh NfOh xyOh UKdf
    GMdf 4Vdf ufdf 0zcf G1cf Q_cf -Adf kUcf 2ecf mGlf 4Mlf OVlf 0okf mukf Q0kf -7kf EOkf 2Vkf
    Ybkf Ohkf E1jf 28jf gCkf eIkf Ucjf Gijf 4pjf uvjf 0Djf GJjf QPjf -Wjf kqif 2wif Y2if bOOg
    vIOg zCOg H9Ng T3Ng _xNg LoNg HiNg 7cNg vWNg PRGg zLGg nFGg T-Fg _4Fg ryFg nrFg 7lFg PfFg
    jYFg 3SFg DMFg fGFg r_Eg 35Eg b8Hg v2Hg zwHg HpHg TjHg _dHg LWHg HQHg 7KHg vEHg D9Gg OPOj
    4QOj mDOj UFOj ewNj w5Nj mkNj 0uNj OZNj YjNj 4BTj GuSj U0Sj ehSj woSj GVSj 0bSj uISj YPSj
    W8Rj ECSj -vRj g1Rj WjRj EpRj OfUj 4mUj mTUj UZUj eGUj wNUj m6Tj 0AUj OtTj YzTj WgTj 5I8j
    JC8j VX8j tO8j xj8j Bd8j 1u8j do8j Z68j J08j pL0j Ve0j NY0j xq0j hk0j 130j dx0j ZE1j p90j
    lQ1j NK1j Bd1j RX1j lp1j 9j1j 521j Jw1j VD2j t81j xP2j BJ2j 1c2j dW2j Zo2j Ji2j F12j APFi
    SRFi kaFi KcFi YmFi qvFi 0xFi C7Fi wZEi CjEi SBKi EHKi qNKi YUKi KaKi 0gKi imKi wIJi iOJi
    UVJi KbJi 4hJi qnJi EuJi y0Ji AfLi SlLi ksLi KyLi Y4Li q_Li 0FMi CLMi wtKi CzKi U5Ki fvpi
    zlpi njpi Tapi PGqi b8pi n6pi rwpi _5oi j3oi zexi HXxi TRxi v8xi b2xi Hwxi Lqxi _ywi Drwi
    Xlwi jfwi vLxi 7Fxi X-wi r4wi f_vi z5vi nzvi Tsvi PYwi bSwi nMwi rGwi _Nvi jHvi XAvi Sopl
    8xpl ycpl Aipl 6Cql sIql K3pl Y9pl C2ol c8ol 8Cll yvkl g1kl 6Vll Mall qIll YOll iJkl cPkl
    C8jl wDkl aikl Mokl KVkl 4ckl SWjl 8djl yKjl AQjl 6wjl s2jl Kjjl Ypjl Ckil cqil iYil 1zam
    Fqam Z_am p1am VVam FTam Rgam heam F-Zm 10Zm lYfm Zqfm Jkfm VFfm l-em RRfm BLfm lrem 1lem
    54em Jyem lSem 1Mem Bfem RZem 1Dhm F8gm ZPhm pJhm Vpgm Fjgm R2gm hwgm FQgm 1Kgm 5dgm Mogk
    eugk w3gk G9gk 8Rgk uXgk Ycgk Gigk sdhk -jhk eBck wIck mOck 8ibk Oobk Yubk m1bk Mtck -0ck
    g6ck WAdk cUck Oack 4hck Wnck MWak ecak wjak Gpak 89Zk uDak YKak GQak sJbk -Pbk AVbk TIFl
    HCFl r8El f3El LxEl 3rEl jlEl vcEl j9Fl X0Fl nL9k LF9k f_8k r48k 3y8k Ds8k Pm8k DE-k X-9k
    r39k _x9k Lr9k nk9k ze9k PY9k T2-k Hw-k rq-k fj-k Ld-k 3X-k jR-k vK-k jp_k Xi_k Lc_k GkWU
    QqWU eZWU seWU 2NWU ITWU u-VU cHWU WWXU gfXU Q0OU ehOU MnOU 2UOU oaOU OIOU cOOU WgPU AmPU
    -TPU sZPU mGPU INPU O6OU 8APU GSQU QYQU eFQU sMQU 25PU I_PU usPU czPU WERU gLRU -4QU BE7U
    x-6U 9T7U VK7U Zf7U JZ7U tq7U lk7U xS6U hM6U xR2U 9k2U Vd2U Zw2U pq2U N82U F22U xl1U Be1U
    dx1U lr1U 5-1U J31U NK2U VE2U By0U xs0U 9_0U V40U ZL1U JF1U tY1U lS1U xA0U h6zU dM0U IkNT
    6qNT swNT S5NT A_NT yFOT cKOT KQOT IWOT acOT 6zFT M6FT SAGT gGGT yMGT cTGT qZGT ofGT amGT
    MsGT iyGT Q5GT C_GT 8FHT qLHT ISHT 6YHT seHT SlHT ArHT yxHT c4HT K-HT IEIT aKIT sRIT HEyT
    b-xT v5xT 7zxT Ltka 3Dla r5ka POla DEla XZla jQla _lla Ljla rlsa 34sa Lysa vFta j-sa XRta
    DLta _eta rYta nrta Lkta P3ta TP57 nj57 TZ57 P647 b047 nJ57 7D57 fF67 DD67 TFB8 HaB8 TQB8
    vwA8 buA8 HDB8 76A8 f8B8 j7B8 3IC8 DGC8 vmB8 7cB8 3xB8 bvB8 _k_7 Tj_7 n3_7 Tt_7 PM_7 bK_7
    nZ_7 7X_7 fZA8 DXA8 3lA8 M1U7 y6U7 opU7 avU7 8PV7 qVV7 gAV7 SGV7 MlV7 ivV7 yrZ7 IUZ7 aeZ7
    8-Z7 KAa7 AtZ7
  `),
  // 沿岸市・冬の船便: 279 items
  '!021': table(`
    El23 2s23 gy23 O423 UM23 GS23 W_-3 IB_3 -L_3 kf-3 2h-3 Ao-3 uy-3 UG-3 mI-3 IT-3 eV-3 Up93
    mz93 w193 O893 EQ93 Wa93 oc93 -m93 E583 2-83 gE93 OK93 Ue83 Gk83 ot83 BeS3 RYS3 drS3 1lS3
    54S3 JxS3 tFT3 l-S3 RsR3 hmR3 RHX3 dYX3 1SX3 5nX3 phX3 NzX3 FtX3 RbW3 BVW3 c1Hz mHIz 4BIz
    -UIz sOIz mhIz QaIz OtIz 8nIz KrDF AWDF SYDF sLDF yNDF I_CF aBDF cXEF KZEF qfLF gMLF STLF
    MALF yGLF ozKF a6KF cLMF qSMF zxta nEua T9ta fHra LBra 3Tra S3Z7 sXa7 CZa7 IKa7 6Na7 csa7
    du43 1w43 hj43 HfyT zZyT fQyT zKyT X2yT 7wyT bQtT PKtT 7EtT nwtT zqtT fjtT zdtT XJuT 7DuT
    P8tT b2tT XiuT jcuT _WuT DPuT HyrT bsrT vlrT 7frT HLsT zFsT f-rT z4rT XksT 7esT vYsT 6ByW
    kLyW a1xW I_xW SYyW khyW SMyW AWyW a3yW 04yW EA6W at5W o05W ST6W EZ6W SG6W gN6W as6W 0z6W
    6g6W om6W CF7W 0M7W i56W Q_6W 6V4W kb4W aJ4W IP4W Su4W k14W Si4W Ao4W aH5W 0O5W 674W NJjX
    9DjX xUjX hOjX 9uiX NoiX p9iX p0iX t6jX d1jX 9KbX xdbX BXbX 93aX txaX JEbX J-aX NDcX d9bX
    hPcX xJcX dqbX tjbX p2bX JwbX N1cX 9vcX xCdX h8cX 9ccX NWcX ppcX picX todX dhdX B0dX EIsV
    2RsV obsV edsV ExrV W7rV g8rV OGsV 0arV GcrV 2AxV IGxV eMxV kgwV WnwV AtwV uzwV 0HwV mNwV
    IUwV -awV 0uvV m0vV Q7vV OBwV EeyV 2lyV oryV exyV EFyV WLyV gSyV OYyV 0sxV GyxV o5xV LoQW
    fmQW jcQW 3aQW DRQW vPQW 7FQW X8PW L6PW _wPW fcYW DWYW 3RYW jLYW PFYW 78XW X3XW rxXW _rXW
    TkXW neXW zYXW PRXW bLXW nFXW L-WW f4WW jyWW 3sWW DlWW vfWW 7ZWW XSWW LMWW _GWW T_VW -oQZ
    ouQZ WdQZ EjQZ OOQZ gXQZ 2CQZ EIQZ e3PZ o8PZ
  `),
  // 海図の余白: 40 items
  '!022': table(`
    vr0a Tt0a H30a LL0a _S0a UlDG GrDG AkCG eqCG zd0G HU0G bp0G vn0G LH0G H9zG 32Xr D9Xr _cYr
    TjYr OT2q 4N2q mH2q UA2q -61q Q01q fZ5E zX5E X34E Lt4E kEVE KOVE A5UE SDVE 0jVE ClVE hJe7
    xPe7 dId7 FOd7 0ZR4
  `),
});
