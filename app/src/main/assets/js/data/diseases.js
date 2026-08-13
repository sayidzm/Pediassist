    const DISEASE_TOPICS = [
     {id:'growth', name:'Büyüme ve Gelişme İzlemi', color:'green', icon:'baby',
       points:['Persentil eğrilerinin doğru kullanımı büyüme takibinin temelidir.','Ardışık ölçümlerdeki persentil kayması, tek bir ölçümden daha değerlidir.','Boy kısalığı/kilo alamama şüphesinde altta yatan organik nedenler dışlanmalıdır.'],
       tip:'Baş çevresi ölçümü 2 yaşına kadar her vizitte rutin yapılmalıdır.'},
     {id:'anemia', name:'Anemi', color:'red', icon:'drop',
       points:['Çocuklarda en sık neden demir eksikliği anemisidir.','Mikrositer anemide talasemi taşıyıcılığı ayırıcı tanıda düşünülmelidir.','Tedaviye yanıt 2-4 hafta içinde retikülosit artışı ile izlenir.'],
       tip:'Demir tedavisine yanıtsızlıkta uyumsuzluk, yanlış tanı veya devam eden kan kaybı araştırılmalıdır.'},
     {id:'uti', name:'İdrar Yolu Enfeksiyonu', color:'turquoise', icon:'drop',
       points:['Ateşli küçük çocukta odak bulunamıyorsa İYE mutlaka düşünülmelidir.','Tanı için uygun teknikle alınmış idrar kültürü altın standarttır.','Tekrarlayan İYE\'de görüntüleme (USG ± VCUG) endikasyonu değerlendirilmelidir.'],
       tip:'Torba ile alınan idrar kültürü yalnızca negatifse güvenilir kabul edilir; pozitif sonuç doğrulanmalıdır.'},
     {id:'constipation', name:'Kabızlık', color:'amber', icon:'pill',
       points:['Çoğu olgu fonksiyoneldir; organik nedenler (Hirschsprung vb.) alarm bulgularıyla ayırt edilir.','Tedavi disimpaksiyon + idame laksatif + davranışsal yaklaşımı içerir.','Yenidoğan döneminde gecikmiş mekonyum çıkışı alarm bulgusudur.'],
       tip:'Aileye idame tedavinin uzun sürebileceği (aylar) baştan anlatılması uyumu artırır.'},
     {id:'vaccines', name:'Aşılar', color:'blue', icon:'shield',
       points:['Ulusal aşı takvimi güncel haliyle takip edilmelidir.','Kontrendikasyonlar (ciddi immünsupresyon, anafilaksi öyküsü) dikkatle değerlendirilmelidir.','Gecikmiş aşılamada "catch-up" şeması uygulanır.'],
       tip:'Hafif üst solunum yolu enfeksiyonu aşılamaya engel değildir.'},
     {id:'discharge', name:'Taburculuk Kriterleri', color:'green', icon:'check',
       points:['Vital bulguların stabil olması ve oral alımın yeterli olması temel şarttır.','Aileye alarm bulguları ve ne zaman geri başvurmaları gerektiği net anlatılmalıdır.','Poliklinik kontrol planı taburculuk öncesi netleştirilmelidir.'],
       tip:'Taburculuk eğitimini yazılı olarak da vermek aile uyumunu artırır.'},
    ];

    const NEWBORN_TOPICS = [
     {id:'nrp', name:'NRP Özet Algoritması', color:'pink', icon:'baby',
       steps:['Doğumda hızlı değerlendirme: term mi? tonus iyi mi? ağlıyor/soluyor mu?','Hayır ise: ısıt, kurula, pozisyon ver, gerekirse sekresyonları temizle, uyar','30 sn sonra apne/gasping veya KH<100: Pozitif basınçlı ventilasyon (PPV) başla','PPV\'ye rağmen KH<60: göğüs kompresyonu + PPV (3:1 oran), O2 artır','KH<60 devam ederse: adrenalin (IV/UV tercih) düşün'],
       tip:'Etkili ventilasyon NRP\'nin en kritik ve en sık ihmal edilen basamağıdır.'},
     {id:'newborn-jaundice', name:'Sarılık', color:'yellow', icon:'baby',
       steps:['Sarılığın başlangıç yaşını (24 saatten önce ise patolojik) değerlendir','Transkütan/serum bilirubin ölç, saatlik yaşa göre nomogramla karşılaştır','Fototerapi eşiğini gestasyonel yaş ve risk faktörlerine göre belirle (AAP 2022 nomogramı)','Değişim transfüzyon eşiğini aşan veya hızlı yükselen bilirubinde acil müdahale planla','Anne sütü sarılığı ile patolojik nedenleri (hemoliz, sepsis) ayırt et'],
       tip:'24 saatten önce başlayan sarılık her zaman patolojik kabul edilip acil değerlendirilmelidir.'},
     {id:'newborn-sepsis', name:'Sepsis Şüphesi', color:'red', icon:'baby',
       steps:['Risk faktörlerini (erken membran rüptürü, maternal ateş, GBS durumu) sorgula','Klinik bulguları (letarji, beslenme güçlüğü, solunum sıkıntısı, temperatür instabilitesi) değerlendir','Sepsis taraması (tam kan sayımı, CRP, kan kültürü ± LP) planla','Ampirik antibiyotik (ampisilin + gentamisin veya sefotaksim) başlamayı geciktirme','Klinik seyre göre tedavi süresini ve kapsamını yeniden değerlendir'],
       tip:'Yenidoğanda klinik bulgular non-spesifik olabilir; düşük eşikle değerlendirme yapılmalıdır.'},
     {id:'newborn-feeding', name:'Beslenme Yetersizliği', color:'amber', icon:'baby',
       steps:['Emme-yutma-solunum koordinasyonunu değerlendir','Kilo kaybı yüzdesini hesapla (doğum kilosuna göre)','Anne sütü yeterliliğini (ıslak bez sayısı, dışkılama paterni) sorgula','Gerekirse laktasyon desteği/takviye planı oluştur','Altta yatan organik neden (kardiyak, nörolojik) şüphesinde ileri değerlendirme yap'],
       tip:'%10\'u aşan kilo kaybı yakın izlem ve destek gerektirir.'},
     {id:'newborn-resp', name:'Solunum Sıkıntısı (Yenidoğan)', color:'blue', icon:'lung',
       steps:['Solunum sayısı, inleme, burun kanadı solunumu, retraksiyonu değerlendir','SpO2 ölç, hedef değerlere göre O2 desteği başla','Olası nedenleri (TTN, RDS, pnömoni, mekonyum aspirasyonu, PPHN) ayırt etmeye çalış','Akciğer grafisi ve gerekirse kan gazı iste','Solunum desteği ihtiyacına göre (CPAP/mekanik ventilasyon) NICU\'ya yönlendir'],
       tip:'Geçici Takipne (TTN) genellikle sezaryen doğumlarda daha sık görülür ve kendini sınırlar.'},
     {id:'newborn-abo', name:'ABO / Rh Uygunsuzluğu', color:'purple', icon:'drop',
       steps:['Anne-bebek kan grubu ve Rh uyumsuzluğunu doğrula','Direkt Coombs testi ile immün hemolizi doğrula','Bilirubin ve hemoglobin seri takibi yap','Fototerapi/değişim transfüzyon eşiklerini hemoliz varlığında daha erken uygula','Ağır hemolitik hastalıkta erken pediatrik hematoloji/neonatoloji konsültasyonu planla'],
       tip:'Coombs pozitif hemolitik hastalıkta bilirubin artış hızı, mutlak değerden daha erken uyarıcı olabilir.'},
    ];

    const SCORES = [
     {id:'gks', name:'Glasgow Koma Skalası (GKS)', color:'purple',
      rows:[['Göz Açma','4: Spontan, 3: Sese, 2: Ağrıya, 1: Yok'],['Motor Yanıt','6: Emirlere uyar, 5: Ağrıyı lokalize eder, 4: Çekilme, 3: Anormal fleksiyon, 2: Ekstansiyon, 1: Yok'],['Sözel Yanıt','5: Oryante, 4: Konfüze, 3: Uygunsuz kelimeler, 2: Anlaşılmaz sesler, 1: Yok']],
      interp:'Toplam 3-15 arası. ≤8 ciddi (genellikle entübasyon endikasyonu), 9-12 orta, 13-15 hafif kabul edilir.'},
     {id:'avpu', name:'AVPU', color:'blue',
      rows:[['A','Alert - Uyanık, tam bilinçli'],['V','Voice - Sese yanıt veriyor'],['P','Pain - Ağrıya yanıt veriyor'],['U','Unresponsive - Yanıtsız']],
      interp:'Hızlı bilinç tarama aracıdır; P ve U seviyeleri genellikle GKS≤8\'e karşılık gelir kabul edilir.'},
     {id:'dehydration-score', name:'Klinik Dehidratasyon Skoru (KDZ)', color:'turquoise',
      rows:[['Genel görünüm','Normal / Susamış-huzursuz / Letarjik-soğuk'],['Göz','Normal / Hafif çökük / Belirgin çökük'],['Mukoza','Nemli / Kuru / Çok kuru'],['Gözyaşı','Var / Azalmış / Yok']],
      interp:'Toplam puanlama sisteme göre değişir; puan arttıkça dehidratasyon şiddeti (hafif→orta→ağır) artar.'},
     {id:'asthma-severity', name:'Astım Atağı Şiddeti', color:'blue',
      rows:[['Hafif','Yürürken nefes darlığı, cümle kurabilir, SpO2≥%95'],['Orta','Konuşurken nefes darlığı, kısa cümleler, SpO2 %91-95'],['Ağır','İstirahatte nefes darlığı, tek kelime, SpO2<%91'],['Hayatı tehdit eden','Sessiz akciğer, siyanoz, bradikardi, bilinç bulanıklığı']],
      interp:'Şiddet sınıflaması tedavi yoğunluğunu (bronkodilatör sıklığı, steroid, hastane yatışı) belirler.'},
     {id:'bronchiolitis-score', name:'Bronşiolit Şiddet Değerlendirmesi', color:'blue',
      rows:[['Solunum sayısı','Yaşa göre normal / hafif artmış / belirgin artmış'],['Retraksiyon','Yok / Hafif / Belirgin (subkostal, interkostal, suprasternal)'],['SpO2','≥%95 / %90-94 / <%90'],['Beslenme','Normal / Azalmış / Alamıyor']],
      interp:'Bulgular arttıkça hastane yatışı ve solunum desteği ihtiyacı olasılığı artar.'},
     {id:'sepsis-warning', name:'Sepsis Uyarı Bulguları', color:'red',
      rows:[['Vital bulgular','Yaşa göre anormal kalp hızı/solunum sayısı, ateş veya hipotermi'],['Perfüzyon','Uzamış kapiller dolum, mottled cilt, zayıf periferik nabız'],['Mental durum','İrritabilite, letarji, azalmış etkileşim'],['Cilt bulgusu','Peteşi/purpura (meningokoksemi açısından kritik)']],
      interp:'Birden fazla uyarı bulgusunun birlikteliği erken sepsis tanıma ve tedavi protokolünü tetiklemelidir.'},
    ];

    const ORDER_TEMPLATES = [
     {id:'order-asthma', name:'Akut Astım Atağı', color:'blue',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Akut astım atağı
    1) O2 (hedef SpO2 ≥%94)
    2) Salbutamol nebül ____ mg + SF 4mL, 20 dk'da bir 3 doz
    3) İpratropium bromür ____ mcg nebül (ağır atakta, salbutamolle birlikte)
    4) Metilprednizolon 1-2 mg/kg IV
    Monitorizasyon: SpO2, solunum sayısı, kalp hızı sürekli
    Kontrol Zamanı: 20 dk sonra yeniden değerlendir
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-anaphylaxis', name:'Anafilaksi', color:'red',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Anafilaksi
    1) Adrenalin 1:1.000, 0.01 mg/kg (max 0.5 mg) IM, anterolateral uyluk - HEMEN
    2) O2 + IV erişim
    3) SF 20 mL/kg IV bolus (hipotansiyon varsa)
    4) Antihistaminik (H1) IV/PO
    5) Metilprednizolon 1-2 mg/kg IV
    Monitorizasyon: SpO2, kalp hızı, kan basıncı, havayolu; en az 4-6 saat gözlem (bifazik reaksiyon riski)
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-status', name:'Status Epileptikus', color:'purple',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Status epileptikus
    1) ABC + O2 + parmak ucu kan şekeri
    2) Midazolam 0.1-0.2 mg/kg IV yavaş puşe (0-5 dk)
    3) Yanıt yoksa 5-10 dk sonra tekrarla
    4) Halen devam ediyorsa 2. basamak (Levetirasetam/Fenitoin/Valproat) yükleme dozu: ${PROTOCOL_NOTE}
    Monitorizasyon: SpO2, solunum, bilinç düzeyi sürekli
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-dka', name:'DKA (Diyabetik Ketoasidoz)', color:'amber',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Diyabetik Ketoasidoz
    1) SF 10 mL/kg IV, 1 saatte infüze et
    2) 1 saat sonra Regüler insülin 0.05-0.1 ünite/kg/saat IV infüzyon (bolus VERME)
    3) Saatlik kan şekeri, 2-4 saatte bir elektrolit (K dahil) takibi
    4) Kan şekeri ~250-300 mg/dL olunca sıvıya dekstroz ekle
    Monitorizasyon: Nörolojik durum (serebral ödem bulguları için), saatlik vital
    Güvenlik Uyarısı: K<3.3 mEq/L ise insülin öncesi potasyum replasmanı gereklidir. ${PROTOCOL_NOTE}`},
     {id:'order-dehydration', name:'Dehidratasyon', color:'turquoise',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Orta-ağır dehidratasyon
    1) SF/RL 10-20 mL/kg IV bolus, 30-60 dk'da infüze et
    2) Bolus sonrası yeniden değerlendir
    3) İdame sıvı: Holliday-Segar formülüyle hesapla + açık
    Monitorizasyon: Perfüzyon, idrar çıkışı, vital bulgular
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-gastro', name:'Akut Gastroenterit', color:'orange',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Akut gastroenterit, dehidratasyon
    1) Hafif-orta dehidratasyon: Oral rehidratasyon solüsyonu, sık-az miktarlarda
    2) Ağır dehidratasyon/tolere edemiyorsa: SF 10-20 mL/kg IV bolus
    3) Ondansetron (kusma nedeniyle oral alamıyorsa): ${PROTOCOL_NOTE}
    Monitorizasyon: Dehidratasyon bulguları, idrar çıkışı
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-sepsis', name:'Sepsis', color:'red',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Sepsis şüphesi/septik şok
    1) Kan kültürü al
    2) Ampirik geniş spektrumlu antibiyotik (ilk 1 saat içinde): ${PROTOCOL_NOTE}
    3) SF 20 mL/kg IV bolus, gerekirse tekrarla (toplam ${PROTOCOL_NOTE})
    4) Sıvıya dirençli şokta vazopressör (noradrenalin) başlamayı düşün
    Monitorizasyon: Laktat, perfüzyon, vital bulgular sık aralıklarla
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-meningitis', name:'Menenjit Şüphesi', color:'purple',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Bakteriyel menenjit şüphesi
    1) Kan kültürü al
    2) Seftriakson 100 mg/kg/gün IV (menenjit dozu) - LP sonucunu beklemeden başla
    3) Kontrendikasyon yoksa LP planla
    4) Peteşi/purpura varsa izolasyon önlemleri
    Monitorizasyon: Bilinç düzeyi, nörolojik muayene, vital bulgular
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-pneumonia', name:'Pnömoni', color:'green',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Toplum kökenli pnömoni
    1) O2 (SpO2<%90-92 ise)
    2) Ampirik antibiyotik (yaş/klinik tabloya göre): ${PROTOCOL_NOTE}
    3) Antipiretik/hidrasyon desteği
    Monitorizasyon: SpO2, solunum sayısı, beslenme durumu
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-bronchiolitis', name:'Bronşiolit', color:'blue',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Bronşiolit
    1) SpO2<%90-92 ise O2 desteği
    2) Nazal aspirasyon
    3) Hidrasyon desteği (oral yetersizse IV/NG)
    4) Rutin bronkodilatör/steroid ÖNERİLMEZ
    Monitorizasyon: SpO2, solunum sıkıntısı bulguları, apne riski (küçük süt çocuğunda)
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-newborn-hypo', name:'Yenidoğan Hipoglisemisi', color:'pink',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Yenidoğan hipoglisemisi
    1) Kan şekerini doğrula
    2) IV erişim varsa %10 Dekstroz 2 mL/kg IV bolus
    3) Sonrasında idame glukoz infüzyonu (GIR hesabına göre): ${PROTOCOL_NOTE}
    4) 30 dk sonra kan şekerini tekrar kontrol et
    Monitorizasyon: Kan şekeri seri takibi, beslenme durumu
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-hyperkalemia', name:'Hiperkalemi', color:'red',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Hiperkalemi (EKG değişikliği ile)
    1) Kalsiyum glukonat %10, 1 mL/kg IV yavaş (en az 5-10 dk), EKG monitörizasyonu altında
    2) Regüler insülin 0.1 ü/kg + Glukoz IV
    3) Salbutamol nebül (adjuvan)
    4) Kayexalate/diyaliz planı: ${PROTOCOL_NOTE}
    Monitorizasyon: Sürekli EKG, seri potasyum düzeyi
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-sedoanalgesia', name:'Sedoanaljezi', color:'orange',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Prosedürel sedoanaljezi
    1) Açlık süresini doğrula (kurum protokolüne göre)
    2) Fentanil 1-2 mcg/kg IV yavaş puşe ± Ketamin 1-2 mg/kg IV
    3) Resüsitasyon ekipmanı ve ters ajanlar (nalokson/flumazenil) hazır bulundur
    Monitorizasyon: SpO2, solunum sayısı, bilinç düzeyi sürekli
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-intubated-sedation', name:'Entübe Hasta Sedasyonu', color:'purple',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Mekanik ventilasyonda sedasyon
    1) Midazolam ${PROTOCOL_NOTE} mcg/kg/saat IV infüzyon
    2) Fentanil ${PROTOCOL_NOTE} mcg/kg/saat IV infüzyon
    3) Sedasyon skorlaması ile (kurum protokolüne göre) düzenli değerlendirme
    Monitorizasyon: Sedasyon derinliği, hemodinami, ekstübasyon hazırlığı için günlük değerlendirme
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
     {id:'order-febrile', name:'Ateşli Çocuk', color:'red',
      text:`Hasta Kilosu: ____ kg
    Endikasyon: Ateş (odak araştırması)
    1) Genel görünüm (PAT) ve vital bulgu değerlendirmesi
    2) <3 ay ise düşük eşikle sepsis taraması: ${PROTOCOL_NOTE}
    3) Antipiretik: Parasetamol 10-15 mg/kg PO/IV veya İbuprofen 5-10 mg/kg PO (≥6 ay)
    Monitorizasyon: Ateş seyri, genel durum, alarm bulguları
    Güvenlik Uyarısı: ${PROTOCOL_NOTE}`},
    ];
