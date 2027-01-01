import {english} from './cinema.js';
export const langs=['en','es','fr','de','pt','ja','ko','zh-CN','hi','ar'];
export const names=['English','Español','Français','Deutsch','Português','日本語','한국어','简体中文','हिन्दी','العربية'];
const dict={};
for(const row of `
play|Start shift|Empezar turno|Prendre le poste|Dienst starten|Iniciar turno|勤務開始|근무 시작|开始值班|शिफ्ट शुरू करें|ابدأ المناوبة
movie|Watch trailer|Ver tráiler|Bande-annonce|Trailer ansehen|Ver trailer|予告編|예고편|预告片|ट्रेलर|شاهد الإعلان
skip|Skip|Saltar|Passer|Überspringen|Pular|スキップ|건너뛰기|跳过|छोड़ें|تخطي
routes|Routes|Rutas|Lignes|Routen|Rotas|路線|노선|航线|मार्ग|الرحلات
shop|Upgrades|Mejoras|Atelier|Werkstatt|Oficina|強化|업그레이드|升级|अपग्रेड|ترقيات
config|Settings|Ajustes|Réglages|Optionen|Ajustes|設定|설정|设置|सेटिंग|الإعدادات
slots|Save slots|Partidas|Sauvegardes|Spielstände|Jogos salvos|セーブ|저장 슬롯|存档|सेव स्लॉट|ملفات الحفظ
flight|Flight|Vuelo|Vol|Flug|Voo|便|비행|航班|उड़ान|رحلة
back|Back|Volver|Retour|Zurück|Voltar|戻る|뒤로|返回|वापस|رجوع
resume|Resume|Continuar|Reprendre|Weiter|Continuar|再開|계속|继续|जारी रखें|متابعة
restart|Restart|Reiniciar|Rejouer|Neustart|Reiniciar|やり直す|재시작|重开|दोबारा|إعادة
pause|Paused|Pausa|Pause|Pause|Pausa|一時停止|일시 정지|暂停|विराम|توقف
home|Main menu|Menú inicial|Accueil|Hauptmenü|Menu inicial|メニュー|메인 메뉴|主菜单|मुख्य मेनू|القائمة
gate|Gate|Puerta|Porte|Gate|Portão|搭乗口|게이트|登机口|गेट|البوابة
load|Cabin|Cabina|Cabine|Kabine|Cabine|客室|객실|机舱|केबिन|المقصورة
air|In flight|En vuelo|En vol|Im Flug|Em voo|飛行中|비행 중|飞行中|हवा में|في الجو
bridge|All aboard!|¡A bordo!|Embarquement !|Alle an Bord!|A bordo!|搭乗完了！|탑승 완료!|登机完毕！|सभी सवार!|اكتمل الصعود
fees|Extra fees|Extras|Suppléments|Aufschläge|Taxas extras|追加料金|추가 요금|附加费|अतिरिक्त शुल्क|رسوم إضافية
fee0|Seat choice|Asiento|Siège|Sitzwahl|Assento|座席指定|좌석 선택|选座|सीट चयन|اختيار المقعد
fee1|Oxygen|Oxígeno|Oxygène|Sauerstoff|Oxigênio|酸素|산소|氧气|ऑक्सीजन|أكسجين
fee2|Armrest|Reposabrazos|Accoudoir|Armlehne|Apoio de braço|肘掛け|팔걸이|扶手|आर्मरेस्ट|مسند اليد
fee3|Window shade|Persiana|Hublot|Sonnenschutz|Persiana|日よけ|차양|遮阳板|पर्दा|ستارة
board|Board|Embarcar|Embarquer|Einsteigen|Embarcar|搭乗|탑승|登机|सवार करें|صعود
press|Hold to crush|Mantén y prensa|Maintenir pour écraser|Halten zum Pressen|Segure e esmague|長押しで圧縮|길게 눌러 압축|长按压缩|दबाकर रखें|اضغط مطولاً
fit|Fits! Release|¡Suelta ya!|Relâchez !|Loslassen!|Solte já!|離して！|놓으세요!|松开！|अब छोड़ें!|اترك الآن
bump|Bump|Excluir|Refuser|Ausladen|Recusar|搭乗拒否|거절|拒载|हटाएँ|استبعاد
voucher|Voucher|Cupón|Bon repas|Gutschein|Vale|食事券|쿠폰|餐券|वाउचर|قسيمة
sticker|Standby|Espera|Attente|Warteliste|Espera|空席待ち|대기|候补|प्रतीक्षा|انتظار
riot|Riot|Protesta|Émeute|Aufruhr|Tumulto|暴動|폭동|骚乱|हंगामा|شغب
queue|In line|En fila|En file|Warten|Na fila|待ち|대기|排队|कतार|الطابور
seats|Seats|Plazas|Places|Sitze|Lugares|座席|좌석|座位|सीटें|مقاعد
full|Full! Bump the rest|¡Lleno! Excluye al resto|Complet ! Refusez les autres|Voll! Rest ausladen|Lotado! Recuse o resto|満席！残りは搭乗拒否|만석! 나머지는 거절|已满！拒载其余乘客|सीटें भरीं! बाकी को हटाएँ|ممتلئة! استبعد الباقين
balance|Balance|Equilibrio|Équilibre|Balance|Equilíbrio|バランス|균형|平衡|संतुलन|توازن
swap|Swap|Cambiar|Échanger|Tauschen|Trocar|入れ替え|교환|交换|बदलें|تبديل
launch|Take off|Despegar|Décoller|Abheben|Decolar|離陸|이륙|起飞|उड़ान भरें|إقلاع
tape|Tape|Cinta|Adhésif|Klebeband|Fita|テープ|테이프|胶带|टेप|شريط
door|Seal door!|¡Sella la puerta!|Fermez la porte !|Tür abdichten!|Vede a porta!|ドアを塞げ！|문 봉쇄!|封住舱门！|दरवाज़ा सील करें!|أغلق الباب
ice|De-ice|Deshielo|Dégivrage|Enteisen|Degelo|除氷|제빙|除冰|बर्फ हटाएँ|أزل الجليد
water|Water|Agua|Eau|Wasser|Água|水|물|水|पानी|ماء
tilt|Lost balance|Desequilibrio|Déséquilibre|Gekippt|Desequilíbrio|傾きすぎ|균형 상실|失衡|संतुलन बिगड़ा|اختل التوازن
late|Missed departure|Demora|Trop tard|Zu spät|Atraso|時間切れ|시간 초과|超时|देर हो गई|فات الموعد
empty|No passengers|Sin pasajeros|Vol vide|Keine Gäste|Sem passageiros|乗客なし|승객 없음|无乘客|यात्री नहीं|لا ركاب
land|Touchdown!|¡Aterrizaje!|Atterrissage !|Gelandet!|Pousamos!|着陸成功！|착륙!|成功着陆！|लैंडिंग!|هبوط ناجح
sales|Tickets|Billetes|Billets|Tickets|Passagens|航空券|티켓|机票|टिकट|التذاكر
fuel|Fuel|Combustible|Carburant|Treibstoff|Combustível|燃料|연료|燃料|ईंधन|وقود
fines|FAA fines|Multas FAA|Amendes FAA|FAA-Strafen|Multas FAA|FAA 罰金|FAA 벌금|FAA 罚款|FAA जुर्माना|غرامات
claims|Bag claims|Daños|Dégâts|Schäden|Danos|荷物破損|배상금|赔偿|नुकसान|أضرار
refunds|Refunds|Reembolsos|Avoirs|Erstattung|Reembolso|返金|환불|退款|रिफंड|استرداد
net|Net profit|Beneficio|Bénéfice|Gewinn|Lucro|純利益|순이익|净利润|शुद्ध लाभ|صافي الربح
rep|Reputation|Reputación|Réputation|Ruf|Reputação|評判|평판|声誉|प्रतिष्ठा|سمعة
master|Volume|Volumen|Volume|Lautstärke|Volume|音量|음량|音量|आवाज़|الصوت
music|Music|Música|Musique|Musik|Música|音楽|음악|音乐|संगीत|الموسيقى
sfx|Effects|Efectos|Effets|Effekte|Efeitos|効果音|효과음|音效|ध्वनि|المؤثرات
graphics|Graphics|Gráficos|Graphismes|Grafik|Gráficos|画質|화질|画质|ग्राफ़िक्स|الرسومات
keys|Controls|Controles|Commandes|Steuerung|Controles|操作|조작|操作|नियंत्रण|التحكم
export|Export|Exportar|Exporter|Export|Exportar|出力|내보내기|导出|निर्यात|تصدير
import|Import|Importar|Importer|Import|Importar|読込|가져오기|导入|आयात|استيراد
invalid|Invalid save|Partida dañada|Fichier invalide|Ungültig|Arquivo inválido|データエラー|파일 오류|无效存档|अमान्य सेव|ملف غير صالح
help1|Crush big bags or charge $48. Extra fees raise the riot meter.|Prensa o cobra $48. Los extras provocan protestas.|Écrasez ou facturez 48 $. Les frais énervent la foule.|Pressen oder 48 $ kassieren. Gebühren erhöhen den Ärger.|Esmague ou cobre $48. Taxas causam tumulto.|圧縮するか48ドル請求。追加料金で怒りが上昇。|가방을 압축하거나 $48 청구. 요금이 오르면 폭동 위험!|压缩大包或收48美元。加收费用会激怒乘客。|बैग दबाएँ या $48 लें। शुल्क से गुस्सा बढ़ेगा।|اضغط الحقائب أو خذ 48 دولارًا. الرسوم تزيد الغضب
help2|Pick two seats to swap. Tape the red bins. Center the dot.|Cambia dos asientos. Sella los rojos y centra el punto.|Échangez deux places. Collez les coffres rouges. Centrez le point.|Zwei Plätze tauschen. Rot abkleben. Punkt zentrieren.|Troque dois assentos. Vede os vermelhos. Centralize o ponto.|2席を交換。赤い棚を固定し、点を中央に。|두 자리를 바꾸고 빨간 짐칸을 고정하세요. 점을 중앙으로!|点两个座位交换。封好红色行李舱，让圆点居中。|दो सीटें बदलें। लाल डिब्बों पर टेप लगाएँ। बिंदु बीच में रखें।|بدّل مقعدين وألصق الخزائن الحمراء ووسّط النقطة
help3|Serve water, seal leaks and keep the plane level.|Sirve agua, sella fugas y mantén el equilibrio.|Servez de l’eau, bouchez les fuites et gardez l’équilibre.|Wasser servieren, Lecks schließen, Flugzeug ausbalancieren.|Sirva água, vede vazamentos e mantenha o equilíbrio.|水を配り、漏れを塞ぎ、水平を保とう。|물을 주고 틈을 막고 균형을 맞추세요.|送水、封住漏气处并保持平衡。|पानी दें, रिसाव रोकें और संतुलन बनाए रखें।|قدّم الماء وأغلق التسربات وحافظ على التوازن
grab|Grab|Agarrar|Saisir|Greifen|Pegar|つかむ|잡기|抓取|पकड़ें|إمساك
use|Use|Usar|Utiliser|Nutzen|Usar|使用|사용|使用|उपयोग|استخدم
dash|Dash|Impulso|Bond|Spurt|Impulso|ダッシュ|돌진|冲刺|दौड़|اندفاع
sprint|Sprint|Correr|Courir|Rennen|Correr|走る|달리기|奔跑|तेज़ दौड़|ركض
delay|Delay|Retraso|Retard|Verspätung|Atraso|遅延|지연|延误|देरी|تأخير
snack|Pretzel|Pretzel|Bretzel|Brezel|Pretzel|プレッツェル|프레첼|椒盐卷饼|प्रेट्ज़ेल|بسكويت
ballast|Ballast|Lastre|Ballast|Ballast|Lastro|バラスト|무게추|配重|भार|ثقل
jam|Printer jam|Atasco|Bourrage|Papierstau|Papel preso|紙詰まり|용지 걸림|卡纸|कागज़ फँसा|انحشار
filming|Live!|¡En vivo!|En direct !|Live!|Ao vivo!|配信中|생방송!|直播中！|लाइव!|مباشر
`.trim().split('\n')){const [key,...words]=row.split('|');dict[key]=words}
export const airports=['Rusty Ridge','Suburban Budget','Sunburn Island','Frostbite Alpine','Metro-Max 99Z','Lagoon Marina','Gold Rush','Neon Sky Casino','Arctic Shelf','CheapSky Orbital'];
export const symbols={left:'←',right:'→',up:'↑',down:'↓',ccw:'⟲',cw:'⟳',lane:'⇄',trip:'−$32',bang:'💥',crush:'✓',cash:'+$',fail:'✕'};
const upgradeKeys=['press','fees','delay','snack','tape','seats','ballast','water','grab','riot'];
const upgradeStats=['1.5 s ✓','+$15','+12 s','−22%','×3','+15%','300 kg','+$15','3 → 1','100 → 45'];
const movies=[english,...[
'CheapSky compró un avión de seis plazas.|Ventas vendió nueve billetes.|La dirección te contrató.|Que quepan las maletas.|Equilibra el avión.|Ah, tú también eres la tripulación.|Empieza tu primer turno.',
'CheapSky a acheté un avion à six places.|Les ventes ont vendu neuf billets.|La direction vous a recruté.|Faites rentrer les bagages.|Équilibrez l’avion.|Au fait, vous êtes aussi l’équipage.|Votre service commence.',
'CheapSky kaufte einen Flieger mit sechs Sitzen.|Der Vertrieb verkaufte neun Tickets.|Die Leitung stellte dich ein.|Mach die Koffer passend.|Halte die Maschine gerade.|Ach ja, du bist auch die Crew.|Dein Dienst beginnt.',
'A CheapSky comprou um avião com seis lugares.|Vendas vendeu nove passagens.|A gerência contratou você.|Faça as malas caberem.|Equilibre o avião.|Ah, você também é a tripulação.|Seu turno começa agora.',
'CheapSkyが6席の飛行機を買った。|営業は9枚の航空券を売った。|会社が雇ったのは君だ。|荷物を詰め込め。|機体を水平に保て。|そうそう、乗務員も君だ。|初勤務が始まる。',
'CheapSky는 6인승 비행기를 샀다.|영업팀은 9장을 팔았다.|회사는 당신을 고용했다.|짐을 구겨 넣으세요.|비행기의 균형을 맞추세요.|참, 승무원도 당신입니다.|첫 근무가 시작됩니다.',
'CheapSky买了一架六座飞机。|销售部卖了九张机票。|公司雇用了你。|把行李塞进去。|保持飞机平衡。|对了，你还得当乘务员。|第一班现在开始。',
'CheapSky ने छह सीटों वाला विमान खरीदा।|सेल्स ने नौ टिकट बेच दिए।|कंपनी ने आपको काम पर रखा।|बैग को फिट करें।|विमान का संतुलन बनाए रखें।|हाँ, विमान के क्रू भी आप ही हैं।|आपकी पहली शिफ्ट शुरू होती है।',
'اشترت CheapSky طائرة بستة مقاعد.|باع الفريق تسع تذاكر.|وظفتك الإدارة.|اجعل الحقائب تتسع.|حافظ على توازن الطائرة.|وأنت طاقم الرحلة أيضًا.|تبدأ مناوبتك الأولى الآن.'
].map(x=>x.split('|'))];
let i=0;
export function language(code){i=Math.max(0,langs.indexOf(code));document.documentElement.lang=langs[i];document.documentElement.dir=i===9?'rtl':'ltr'}
export const t=k=>dict[k]?.[i]??symbols[k]??k;
export const upgrade=k=>t(upgradeKeys[k])+'  '+upgradeStats[k];
export const captions=()=>movies[i];
