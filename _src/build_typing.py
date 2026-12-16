# Builds skills/typing.json : exams + original Agrikranti practice passages
import json, re, sys

P = []
def add(pid, lang, level, title, text):
    text = re.sub(r'\s+', ' ', text).strip()
    P.append({"id": pid, "lang": lang, "level": level, "title": title, "text": text,
              "words": len(text.split()), "src": "Agrikranti original practice passage"})

# ---------------- English ----------------
add("TE01", "en", "easy", "A Visit to the Village Market", """
Every Sunday a small market is held in our village. Farmers come early in the morning with fresh vegetables, fruits and grains.
Women sell milk, curd and homemade pickles. Children enjoy sweets and toys at the corner shops. The market is not only a place
to buy and sell goods. It is also a place where people meet, share news and talk about the weather and the crops. Old friends
sit under the big neem tree and drink tea. By noon the market becomes very busy and noisy. In the evening the sellers pack their
goods and go back home. The village market teaches us the value of hard work, honest trade and good relations with our neighbours.
""")
add("TE02", "en", "easy", "The Value of Time", """
Time is the most precious thing in our life. Money once lost can be earned again, but time once lost never comes back. A student
who wastes his time in idle talk and games cannot do well in the examination. A farmer who does not sow his seeds at the right
time cannot get a good harvest. Successful people always plan their day and finish their work on time. They get up early, keep
their tasks in order and do not wait for tomorrow. We should make a simple time table and follow it every day. We must give proper
time to study, work, rest and exercise. If we respect time, time will also respect us and lead us to success.
""")
add("TE03", "en", "easy", "Our Post Office", """
The post office is an old and useful public office. In the past it was the main way to send letters and money orders to our
relatives living far away. Today the post office has changed with time. It now offers savings accounts, insurance, speed post
and banking services through the India Post Payments Bank. Many people in villages open small savings accounts here because the
post office is near their homes. The postman is a familiar face in every village and town. He works in heat, cold and rain to
deliver our letters and parcels. We should be polite to him and value his service to the society.
""")
add("TE04", "en", "medium", "Digital Services in Rural India", """
In recent years digital services have reached many villages of India. With a mobile phone and an internet connection, a common
person can now pay electricity bills, book railway tickets, check land records and apply for many government schemes without
visiting an office. Common Service Centres have been opened at the village level to help people who do not know how to use these
services. A trained operator at the centre fills online forms, prints certificates and guides the villagers. Farmers can see the
latest market prices of their crops and get weather advice on their phones. Students can attend online classes and read books in
digital libraries. However, many challenges still remain. In some areas the internet speed is slow and the power supply is not
regular. Many elderly people are not comfortable with smart phones. Online fraud is also a serious danger, and people must never
share their bank details or one time passwords with strangers. If these problems are solved with proper training and awareness,
digital services can save time, reduce corruption and bring the government closer to the people.
""")
add("TE05", "en", "medium", "Importance of Trees", """
Trees are a great gift of nature to human beings. They give us oxygen, which is necessary for life, and absorb carbon dioxide from
the air. They provide fruits, wood, fodder, medicines and many other useful things. The roots of trees hold the soil together and
protect it from erosion during heavy rain. Forests help in bringing rainfall and keep the climate of a region balanced. Birds and
animals make their homes in trees, so trees also protect wildlife. In summer the shade of a big tree gives relief to tired
travellers and animals. Sadly, a large number of trees are being cut for building roads, houses and factories. This has led to
pollution, floods and a rise in temperature. It is our duty to protect the trees that we already have and to plant new ones.
Every family can plant at least one tree on special occasions like birthdays. Schools and offices can organise plantation drives
every year. If each person takes care of a few trees, our villages and cities will become green, clean and healthy.
""")
add("TE06", "en", "medium", "Banks and Rural Development", """
Banks play an important role in the development of rural areas. In the past, farmers and small traders had to borrow money from
local money lenders at very high rates of interest. Many families fell into a cycle of debt which they could not escape for years.
The spread of bank branches in villages has changed this picture to a large extent. Today a farmer can get crop loans at a low rate
of interest through the Kisan Credit Card. Self help groups of women receive loans to start small businesses like tailoring, dairy
and food processing. Government subsidies and pensions are now sent directly into the bank accounts of the beneficiaries, which
reduces delay and leakage. Business correspondents visit villages and provide basic banking services at the doorstep. Still, many
rural people hesitate to visit a bank because of lack of education and fear of paper work. Bank staff should therefore behave
politely and explain the rules in simple language. Financial literacy camps can also help people understand saving, insurance and
safe digital payments.
""")
add("TE07", "en", "medium", "Road Safety", """
Road accidents have become a serious problem in our country. Every year thousands of people lose their lives and many more are
injured on the roads. Most of these accidents can be avoided if we follow simple traffic rules. Drivers must not cross the speed
limit and should never drive after drinking alcohol. Riders of two wheelers must always wear a helmet, and people in cars must use
seat belts. Using a mobile phone while driving is very dangerous because it takes away our attention from the road. Pedestrians
should walk on the footpath and cross the road only at the zebra crossing. Children should be taught the meaning of traffic lights
and signs from an early age. Parents must not allow minors to drive vehicles. The government has made strict laws and heavy fines
for breaking traffic rules, but laws alone cannot solve the problem. Every citizen has to develop the habit of safe driving and
respect for the lives of others. If someone is injured in an accident, we should help him reach the hospital without delay.
""")
add("TE08", "en", "hard", "The Public Distribution System", """
The Public Distribution System, commonly known as the PDS, is one of the largest food security networks in the world. Under this
system food grains such as wheat and rice are supplied at subsidised rates to eligible households through a wide network of fair
price shops. The Central Government procures grains from farmers at the minimum support price, stores them through the Food
Corporation of India and allocates them to the States. The State Governments are responsible for identifying beneficiaries,
issuing ration cards and running the fair price shops. The National Food Security Act, 2013, gave a legal right to subsidised food
grains to a large section of the population, covering up to 75 per cent of the rural and 50 per cent of the urban population.
In recent years the system has been reformed with the help of technology. Ration cards have been digitised and linked with Aadhaar,
and electronic point of sale machines have been installed at many shops, so that grains are given only after the identity of the
beneficiary is verified. The One Nation One Ration Card scheme allows migrant workers to collect their ration from any fair price
shop in the country. In spite of these steps, some problems such as wrong inclusion, poor quality of grains, late supply and weak
monitoring are still reported. Regular social audits, active vigilance committees and a quick grievance redressal system can make
the PDS more transparent, efficient and useful for the poor.
""")
add("TE09", "en", "hard", "Climate Change and Indian Agriculture", """
Agriculture in India depends heavily on the monsoon, and therefore it is very sensitive to changes in the climate. In the last few
decades farmers have noticed that the rainfall pattern has become irregular. Sometimes the monsoon arrives late, and sometimes very
heavy rain falls within a few days, causing floods and damage to standing crops. Long dry spells, rising temperatures and sudden
heat waves during the grain filling stage of wheat can reduce the yield to a great extent. Unseasonal rain and hailstorms at the
time of harvest also bring heavy losses. Changes in temperature and humidity encourage new pests and diseases, which increase the
cost of cultivation. Small and marginal farmers, who have limited resources, are the worst affected. To face these challenges,
scientists are developing climate resilient varieties that can tolerate drought, flood and heat. Farmers are being advised to adopt
practices such as crop diversification, timely sowing, conservation tillage, mulching, micro irrigation and integrated nutrient
management. Weather based agro advisories sent through mobile phones help farmers plan sowing, irrigation and spraying. Crop
insurance provides some protection against losses caused by natural calamities. Water harvesting structures, farm ponds and the
recharge of ground water can reduce the risk of drought. A combined effort of farmers, scientists, extension workers and the
government is necessary to make Indian agriculture strong enough to withstand the effects of climate change.
""")
add("TE10", "en", "hard", "The Right to Information Act", """
The Right to Information Act, 2005, is an important law which empowers every citizen of India to seek information from public
authorities. Before this law came into force, most government records were treated as secret, and ordinary people found it
difficult to know how decisions were taken or how public money was spent. Under the Act, any citizen can submit a simple written
application, along with the prescribed fee, to the Public Information Officer of the concerned office. The officer is required to
provide the information within thirty days. If the information concerns the life or liberty of a person, it must be supplied
within forty eight hours. Applicants who belong to the below poverty line category are exempted from paying the fee. If the
information is refused or not given in time, the applicant can file a first appeal before a senior officer and, after that, a
second appeal before the Information Commission. Certain information, such as matters affecting the sovereignty and security of
the country, is exempted from disclosure. The Act has helped citizens expose corruption, track the status of their applications,
and demand better services from schools, hospitals and local offices. At the same time, it places a responsibility on citizens to
use this right wisely and not to burden offices with frivolous requests. When public servants know that their work can be examined
by the people, they become more careful, transparent and accountable in their daily functioning.
""")

# ---------------- Hindi ----------------
add("TH01", "hi", "easy", "गाँव का साप्ताहिक बाज़ार", """
हमारे गाँव में हर रविवार को एक छोटा बाज़ार लगता है। सुबह होते ही किसान ताज़ी सब्ज़ियाँ, फल और अनाज लेकर आ जाते हैं। महिलाएँ दूध,
दही और घर का बना अचार बेचती हैं। बच्चे मिठाई और खिलौनों की दुकानों पर खुश दिखाई देते हैं। यह बाज़ार केवल खरीदने और बेचने की जगह नहीं है।
यहाँ लोग एक दूसरे से मिलते हैं, समाचार सुनते हैं और मौसम तथा फसल की बातें करते हैं। पुराने मित्र बड़े नीम के पेड़ के नीचे बैठकर चाय पीते हैं।
दोपहर तक बाज़ार में बहुत भीड़ हो जाती है। शाम को दुकानदार अपना सामान समेटकर घर लौट जाते हैं। गाँव का बाज़ार हमें मेहनत, ईमानदारी और
आपसी मेल जोल का महत्व सिखाता है।
""")
add("TH02", "hi", "easy", "समय का महत्व", """
समय हमारे जीवन की सबसे कीमती वस्तु है। खोया हुआ धन फिर से कमाया जा सकता है, परंतु बीता हुआ समय कभी लौटकर नहीं आता। जो विद्यार्थी अपना
समय व्यर्थ की बातों में गँवाता है, वह परीक्षा में अच्छा परिणाम नहीं ला पाता। जो किसान समय पर बीज नहीं बोता, उसे अच्छी फसल नहीं मिलती।
सफल लोग अपने दिन की योजना पहले से बनाते हैं और हर काम समय पर पूरा करते हैं। वे सुबह जल्दी उठते हैं और आज का काम कल पर नहीं टालते।
हमें भी एक सरल समय सारणी बनानी चाहिए और उसका प्रतिदिन पालन करना चाहिए। पढ़ाई, काम, आराम और व्यायाम सबको उचित समय देना चाहिए।
जो समय का सम्मान करता है, समय भी उसे सफलता देता है।
""")
add("TH03", "hi", "easy", "हमारा पुस्तकालय", """
पुस्तकालय ज्ञान का भंडार होता है। यहाँ अनेक विषयों की पुस्तकें, समाचार पत्र और पत्रिकाएँ एक ही स्थान पर मिल जाती हैं। हर व्यक्ति सभी पुस्तकें
खरीद नहीं सकता, इसलिए पुस्तकालय गरीब और मेधावी विद्यार्थियों के लिए बहुत उपयोगी है। हमारे विद्यालय के पुस्तकालय में एक शांत वाचनालय है,
जहाँ बैठकर विद्यार्थी पढ़ाई करते हैं। पुस्तकालय के कुछ नियम होते हैं। वहाँ शोर नहीं करना चाहिए और पुस्तकों को साफ़ तथा सुरक्षित रखना चाहिए।
ली गई पुस्तक समय पर लौटानी चाहिए, ताकि दूसरे लोग भी उसका लाभ उठा सकें। आजकल कई पुस्तकालयों में कंप्यूटर और इंटरनेट की सुविधा भी है।
हमें पुस्तकालय का नियमित उपयोग करना चाहिए और पढ़ने की अच्छी आदत डालनी चाहिए।
""")
add("TH04", "hi", "medium", "गाँवों तक डिजिटल सेवाएँ", """
पिछले कुछ वर्षों में डिजिटल सेवाएँ भारत के अनेक गाँवों तक पहुँच गई हैं। अब मोबाइल फोन और इंटरनेट की सहायता से साधारण व्यक्ति भी बिजली का
बिल जमा कर सकता है, रेल का टिकट बुक कर सकता है, भूमि के अभिलेख देख सकता है और कई सरकारी योजनाओं के लिए आवेदन कर सकता है। जो लोग
इन सेवाओं का उपयोग करना नहीं जानते, उनकी सहायता के लिए गाँव स्तर पर जन सेवा केंद्र खोले गए हैं। केंद्र पर प्रशिक्षित संचालक ऑनलाइन फॉर्म
भरता है, प्रमाण पत्र छापता है और ग्रामीणों का मार्गदर्शन करता है। किसान अपने फोन पर फसलों के ताज़ा बाज़ार भाव और मौसम की सलाह देख सकते हैं।
विद्यार्थी ऑनलाइन कक्षाओं में भाग ले सकते हैं और डिजिटल पुस्तकालयों की पुस्तकें पढ़ सकते हैं। फिर भी कई चुनौतियाँ बनी हुई हैं। कुछ क्षेत्रों में
इंटरनेट की गति धीमी है और बिजली की आपूर्ति नियमित नहीं है। अनेक बुज़ुर्ग लोग स्मार्ट फोन का उपयोग सहजता से नहीं कर पाते। ऑनलाइन धोखाधड़ी
भी एक गंभीर खतरा है, इसलिए किसी अनजान व्यक्ति को बैंक की जानकारी या ओटीपी कभी नहीं बताना चाहिए। उचित प्रशिक्षण और जागरूकता से इन
समस्याओं को दूर किया जा सकता है।
""")
add("TH05", "hi", "medium", "वृक्षों का महत्व", """
वृक्ष प्रकृति का मनुष्य को दिया हुआ अनमोल उपहार हैं। वे हमें जीवन के लिए आवश्यक ऑक्सीजन देते हैं और वायु से कार्बन डाइऑक्साइड को सोखते
हैं। वृक्षों से हमें फल, लकड़ी, चारा, औषधियाँ और अनेक उपयोगी वस्तुएँ प्राप्त होती हैं। उनकी जड़ें मिट्टी को बाँधकर रखती हैं और भारी वर्षा में
मृदा अपरदन को रोकती हैं। वन किसी क्षेत्र में वर्षा लाने और जलवायु को संतुलित रखने में सहायक होते हैं। पक्षी और अनेक जीव वृक्षों पर अपना घर
बनाते हैं, इसलिए वृक्ष वन्य जीवों की भी रक्षा करते हैं। गर्मी के दिनों में बड़े पेड़ की छाया थके हुए यात्रियों और पशुओं को राहत देती है। दुख की बात
है कि सड़क, मकान और कारखाने बनाने के लिए बड़ी संख्या में पेड़ काटे जा रहे हैं। इससे प्रदूषण, बाढ़ और तापमान में वृद्धि जैसी समस्याएँ बढ़ी हैं।
हमारा कर्तव्य है कि हम मौजूद वृक्षों की रक्षा करें और नए पौधे लगाएँ। हर परिवार जन्मदिन जैसे विशेष अवसरों पर कम से कम एक पौधा लगा सकता
है। यदि हर व्यक्ति कुछ पेड़ों की देखभाल करे, तो हमारे गाँव और शहर हरे भरे, स्वच्छ और स्वस्थ बन जाएँगे।
""")
add("TH06", "hi", "medium", "सड़क सुरक्षा", """
सड़क दुर्घटनाएँ हमारे देश की एक गंभीर समस्या बन गई हैं। हर वर्ष हज़ारों लोग सड़कों पर अपनी जान गँवा देते हैं और उससे कहीं अधिक लोग घायल
होते हैं। यदि हम यातायात के सरल नियमों का पालन करें, तो इनमें से अधिकतर दुर्घटनाओं को रोका जा सकता है। वाहन चालक को निर्धारित गति सीमा
से अधिक तेज़ नहीं चलना चाहिए और शराब पीकर कभी गाड़ी नहीं चलानी चाहिए। दोपहिया वाहन चलाते समय हेलमेट और कार में सीट बेल्ट अवश्य
लगानी चाहिए। गाड़ी चलाते हुए मोबाइल फोन का उपयोग बहुत खतरनाक है, क्योंकि इससे हमारा ध्यान सड़क से हट जाता है। पैदल चलने वालों को
फुटपाथ पर चलना चाहिए और सड़क केवल ज़ेबरा क्रॉसिंग से पार करनी चाहिए। बच्चों को छोटी उम्र से ही ट्रैफिक लाइट और संकेतों का अर्थ सिखाना
चाहिए। माता पिता को नाबालिग बच्चों को वाहन चलाने की अनुमति नहीं देनी चाहिए। केवल कानून से यह समस्या हल नहीं होगी। हर नागरिक को सुरक्षित
चलने की आदत डालनी होगी और दूसरों के जीवन का सम्मान करना होगा।
""")
add("TH07", "hi", "medium", "स्वच्छ भारत, स्वस्थ भारत", """
स्वच्छता अच्छे स्वास्थ्य की पहली शर्त है। गंदगी से मक्खी, मच्छर और अनेक रोगाणु पनपते हैं, जो दस्त, मलेरिया और डेंगू जैसी बीमारियाँ फैलाते हैं।
इसी बात को ध्यान में रखकर दो अक्टूबर, दो हज़ार चौदह को स्वच्छ भारत मिशन आरंभ किया गया था। इस अभियान के अंतर्गत गाँवों और शहरों में करोड़ों
शौचालय बनाए गए और खुले में शौच की आदत को समाप्त करने पर ज़ोर दिया गया। लोगों को गीले और सूखे कचरे को अलग अलग रखने के लिए प्रेरित
किया गया। विद्यालयों में बच्चों को खाना खाने से पहले और शौच के बाद साबुन से हाथ धोने की आदत सिखाई जा रही है। स्वच्छता केवल सरकार का
काम नहीं है, यह हर नागरिक की ज़िम्मेदारी है। हमें अपने घर के साथ साथ गली, विद्यालय, कार्यालय और सार्वजनिक स्थानों को भी साफ़ रखना
चाहिए। सड़क पर कचरा फेंकना और दीवारों पर थूकना बुरी आदतें हैं। जब हर व्यक्ति स्वच्छता को अपने जीवन का हिस्सा बना लेगा, तभी भारत
सच्चे अर्थों में स्वस्थ बन सकेगा।
""")
add("TH08", "hi", "hard", "जन वितरण प्रणाली", """
जन वितरण प्रणाली विश्व के सबसे बड़े खाद्य सुरक्षा तंत्रों में से एक है। इस प्रणाली के अंतर्गत गेहूँ और चावल जैसे खाद्यान्न उचित मूल्य की दुकानों के
विशाल नेटवर्क के माध्यम से पात्र परिवारों को रियायती दर पर उपलब्ध कराए जाते हैं। केंद्र सरकार किसानों से न्यूनतम समर्थन मूल्य पर अनाज की खरीद
करती है, भारतीय खाद्य निगम के माध्यम से उसका भंडारण करती है और राज्यों को आवंटन करती है। लाभार्थियों की पहचान करना, राशन कार्ड जारी करना
और उचित मूल्य की दुकानों का संचालन करना राज्य सरकारों का दायित्व है। राष्ट्रीय खाद्य सुरक्षा अधिनियम, दो हज़ार तेरह ने ग्रामीण जनसंख्या के पचहत्तर
प्रतिशत तक और शहरी जनसंख्या के पचास प्रतिशत तक लोगों को रियायती खाद्यान्न का कानूनी अधिकार दिया। हाल के वर्षों में तकनीक की सहायता से इस
प्रणाली में अनेक सुधार किए गए हैं। राशन कार्डों का डिजिटलीकरण करके उन्हें आधार से जोड़ा गया है और अनेक दुकानों पर इलेक्ट्रॉनिक मशीनें लगाई गई
हैं, ताकि लाभार्थी की पहचान की पुष्टि होने के बाद ही अनाज दिया जाए। एक राष्ट्र एक राशन कार्ड योजना से प्रवासी मज़दूर देश की किसी भी उचित मूल्य
की दुकान से अपना राशन ले सकते हैं। इन प्रयासों के बावजूद गलत लाभार्थियों का चयन, अनाज की खराब गुणवत्ता, देर से आपूर्ति और कमज़ोर निगरानी
जैसी समस्याएँ अब भी सामने आती हैं। नियमित सामाजिक अंकेक्षण, सक्रिय निगरानी समितियाँ और शिकायतों का त्वरित निवारण इस प्रणाली को अधिक
पारदर्शी और उपयोगी बना सकते हैं।
""")
add("TH09", "hi", "hard", "जलवायु परिवर्तन और भारतीय कृषि", """
भारत की कृषि बहुत हद तक मानसून पर निर्भर है, इसलिए यह जलवायु में होने वाले परिवर्तनों के प्रति अत्यंत संवेदनशील है। पिछले कुछ दशकों में किसानों
ने अनुभव किया है कि वर्षा का स्वरूप अनियमित हो गया है। कभी मानसून देर से आता है और कभी कुछ ही दिनों में इतनी अधिक वर्षा हो जाती है कि बाढ़ से
खड़ी फसलें नष्ट हो जाती हैं। लंबे सूखे, बढ़ता तापमान और गेहूँ में दाना भरने के समय अचानक आने वाली लू उपज को बहुत कम कर देती है। कटाई के समय
बेमौसम वर्षा और ओलावृष्टि से भी भारी नुकसान होता है। तापमान और आर्द्रता में बदलाव से नए कीट और रोग पनपते हैं, जिससे खेती की लागत बढ़
जाती है। सीमित साधनों वाले छोटे और सीमांत किसान इससे सबसे अधिक प्रभावित होते हैं। इन चुनौतियों का सामना करने के लिए वैज्ञानिक ऐसी जलवायु
अनुकूल किस्में विकसित कर रहे हैं, जो सूखा, बाढ़ और गर्मी सहन कर सकें। किसानों को फसल विविधीकरण, समय पर बुवाई, संरक्षण जुताई, पलवार,
सूक्ष्म सिंचाई और एकीकृत पोषक तत्व प्रबंधन अपनाने की सलाह दी जा रही है। मोबाइल फोन पर भेजी जाने वाली मौसम आधारित कृषि सलाह से किसान
बुवाई, सिंचाई और छिड़काव की योजना बना सकते हैं। फसल बीमा प्राकृतिक आपदाओं से होने वाले नुकसान से कुछ सुरक्षा देता है। खेत तालाब, वर्षा जल
संचयन और भूजल पुनर्भरण से सूखे का जोखिम कम किया जा सकता है। किसानों, वैज्ञानिकों, प्रसार कार्यकर्ताओं और सरकार के संयुक्त प्रयास से ही भारतीय
कृषि को जलवायु परिवर्तन के प्रभावों का सामना करने योग्य बनाया जा सकता है।
""")
add("TH10", "hi", "hard", "सूचना का अधिकार अधिनियम", """
सूचना का अधिकार अधिनियम, दो हज़ार पाँच, एक महत्वपूर्ण कानून है, जो भारत के प्रत्येक नागरिक को लोक प्राधिकरणों से सूचना माँगने का अधिकार देता
है। इस कानून के लागू होने से पहले अधिकांश सरकारी अभिलेख गोपनीय माने जाते थे और आम लोगों के लिए यह जानना कठिन था कि निर्णय कैसे लिए जाते
हैं या सार्वजनिक धन कैसे खर्च होता है। इस अधिनियम के अंतर्गत कोई भी नागरिक निर्धारित शुल्क के साथ संबंधित कार्यालय के लोक सूचना अधिकारी
को एक सरल लिखित आवेदन दे सकता है। अधिकारी को तीस दिनों के भीतर सूचना देनी होती है। यदि सूचना किसी व्यक्ति के जीवन या स्वतंत्रता से संबंधित
हो, तो उसे अड़तालीस घंटों के भीतर देना आवश्यक है। गरीबी रेखा से नीचे की श्रेणी के आवेदकों को शुल्क से छूट दी गई है। यदि सूचना देने से मना कर
दिया जाए या समय पर न दी जाए, तो आवेदक पहले वरिष्ठ अधिकारी के समक्ष प्रथम अपील और उसके बाद सूचना आयोग के समक्ष द्वितीय अपील कर
सकता है। देश की संप्रभुता और सुरक्षा को प्रभावित करने वाली कुछ सूचनाओं को प्रकटीकरण से छूट दी गई है। इस अधिनियम ने नागरिकों को भ्रष्टाचार
उजागर करने, अपने आवेदनों की स्थिति जानने और विद्यालयों, अस्पतालों तथा स्थानीय कार्यालयों से बेहतर सेवाएँ माँगने में सहायता की है। साथ ही,
नागरिकों का भी दायित्व है कि वे इस अधिकार का विवेक से उपयोग करें। जब लोक सेवकों को पता होता है कि जनता उनके काम की जाँच कर सकती है,
तो वे अपने दैनिक कार्य में अधिक सावधान, पारदर्शी और जवाबदेह बनते हैं।
""")

# ---------------- Exams ----------------
# Facts verified Dec 2026: SSC CHSL LDC/JSA (SSC skill test instructions: Eng 35 / Hin 30 wpm, 10 min);
# UPSSSC Junior Assistant (Eng 30 / Hin 25 wpm, 5 min each); RRB NTPC CBTST (Eng 30 / Hin 25 wpm, 10 min,
# editing tools not allowed); BSSC Steno/Typist from skills/course.json exam block (Adv. 07/25).
E = []
def ex(eid, vendor, title, posts, lang, minutes, wpm, err, diff, note, hiKb="rg", backspace=True, pop=False):
    E.append({"id": eid, "vendor": vendor, "title": title, "posts": posts, "lang": lang, "min": minutes,
              "wpm": wpm, "err": err, "diff": diff, "note": note, "hiKb": hiKb, "backspace": backspace, "pop": pop})

ex("bssc-steno-hi", "BSSC", "BSSC STENOGRAPHER TYPING TEST HINDI", "आशुलिपिक / आशुटंकक ग्रेड-III", "hi", 10, 30, 1.5, "hard",
   "BSSC विज्ञापन 07/25: Mangal font, Remington Gail layout. लक्ष्य 300 शब्द / 10 मिनट.", "rg", True, True)
ex("bssc-steno-en", "BSSC", "BSSC STENOGRAPHER TYPING TEST ENGLISH", "Stenographer / Steno-typist Grade-III", "en", 10, 30, 1.5, "hard",
   "BSSC Adv. 07/25: English (US) layout, target 300 words in 10 minutes.", "rg", True, True)
ex("ssc-chsl-en", "SSC", "SSC CHSL TYPING TEST ENGLISH", "LDC, JSA, PA/SA", "en", 10, 35, 5, "hard",
   "SSC skill test: 35 w.p.m. (10500 KDPH), 10 minutes.", pop=True)
ex("ssc-chsl-hi", "SSC", "SSC CHSL TYPING TEST HINDI", "LDC, JSA, PA/SA", "hi", 10, 30, 5, "medium",
   "SSC skill test: 30 w.p.m. (9000 KDPH), 10 minutes.", "inscript")
ex("upsssc-ja-en", "UPSSSC", "UPSSSC JUNIOR ASSISTANT TYPING TEST ENGLISH", "Junior Assistant (कनिष्ठ सहायक)", "en", 5, 30, 10, "medium",
   "UPSSSC JA: English 30 WPM, 5 minutes.")
ex("upsssc-ja-hi", "UPSSSC", "UPSSSC JUNIOR ASSISTANT TYPING TEST HINDI", "Junior Assistant (कनिष्ठ सहायक)", "hi", 5, 25, 10, "medium",
   "UPSSSC JA: Hindi 25 WPM, 5 minutes, Mangal (Inscript) / Kruti Dev.", "inscript", True, True)
ex("rrb-ntpc-en", "RRB", "RRB NTPC TYPING SKILL TEST ENGLISH", "Junior Clerk / Accounts Clerk cum Typist", "en", 10, 30, 5, "medium",
   "RRB CBTST: 30 WPM, 10 minutes, editing tools not allowed.")
ex("rrb-ntpc-hi", "RRB", "RRB NTPC TYPING SKILL TEST HINDI", "Junior Clerk / Accounts Clerk cum Typist", "hi", 10, 25, 5, "medium",
   "RRB CBTST: Hindi 25 WPM, 10 minutes.", "inscript")
ex("all-en", "PRACTICE", "ALL EXAM PRACTICE TEST ENGLISH", "ENGLISH TYPING", "en", 10, 30, 5, "easy", "Free practice for every exam.", pop=False)
ex("all-hi", "PRACTICE", "ALL EXAM PRACTICE TEST HINDI", "HINDI TYPING", "hi", 10, 25, 5, "easy", "हर परीक्षा के लिए free अभ्यास.")

out = {"v": 1, "brand": "Agrikranti1928", "exams": E, "passages": P}
json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
for p in P: print(p["id"], p["lang"], p["level"], p["words"])
