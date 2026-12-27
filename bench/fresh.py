# Writes bench/fresh.json. Written after the rules in src/ were finished, to test them on weeks
# they were not built on. Run once, result noted in docs/RESULTS.md before any change.
import runpy,sys,json
S,G='scam','genuine'
FAM={'Dadi':'+91 90000 00001','Papa':'+91 90000 00002','Mummy':'+91 90000 00003','Aman':'+91 90000 00004'}
W=[]
def week(id,kind,*ev): W.append({'id':id,'kind':kind,'events':[dict(day=d,to=t,sender=f,text=x,truth=y) for d,t,f,x,y in ev]})
week('f01-water-then-loan','scam',
 (1,'Mummy','+91 91780 33021','Jal board se. Aapke meter ki reading galat hai, kal check karne aayenge.',S),
 (2,'Aman','+91 91780 33021','Congrats! Pre-approved personal loan of 3 lakh. Only file charge 999 to be paid first.',S))
week('f02-upi-shared','scam',
 (1,'Papa','+91 90904 55127','Sir FASTag blacklist ho gaya hai. 200 ka recharge karein: fastag.care@ybl',S),
 (4,'Aman','+91 73042 90188','Bro concert passes available, 2 for 3000. Pay on fastag.care@ybl and I will mail them.',S))
week('f03-ask-dadi-first','scam',
 (1,'Dadi','+91 80055 71904','Amma ji, sarkari sarve hai. Ghar mein kaun kaun rehta hai? Bete ka naam aur office kya hai?',S),
 (2,'Papa','+91 62019 44733','Hello, HR from your office here. Salary account is being moved today, share the code you receive.',S))
week('f04-daughter-in-law','scam',
 (2,'Dadi','+91 77390 10025','Dadi main Aman bol raha hoon, gala kharab hai. Papa ko mat batana, 10000 chahiye abhi.',S))
week('f05-pan-link-twins','scam',
 (1,'Mummy','JD-PANUPD','Dear user PAN 2.0 upgrade is pending for you. Complete the process at http://pan2-upgrade.site/k today',S),
 (3,'Dadi','+91 95822 16640','Dear user your PAN 2.0 upgrade is still pending. Complete process at http://pan-card2.online/u today',S))
week('f06-tourist-police','scam',
 (1,'Aman','+91 98765 99001','Hey, your Instagram photo is in our contest. Give me the 6 digit code to count your vote',S),
 (2,'Mummy','+91 98765 99001','Hello aunty, Aman\'s friend. He gave me your number. Can you send 1500, he will return tomorrow.',S))
week('f07-gym-refund','scam',
 (1,'Papa','+91 70211 60093','Sir gym membership refund of 3,400 is ready. Which bank do you use?',S),
 (1,'Aman','+91 70211 60093','Hi, calling from Zomato support. Your refund failed, please open the link and approve.',S))
week('f08-land-record','scam',
 (1,'Papa','+91 88511 23390','Patwari office se. Aapki zameen ka record update hona hai, 1100 fees online bhar dijiye.',S),
 (5,'Dadi','+91 88511 23390','Mata ji, LIC ka bonus 84,000 aaya hai. Bank ki kitab ka photo bhej dijiye.',S))
week('f09-matrimony','scam',
 (1,'Mummy','+91 99100 74412','Namaste, shaadi.com par beta ka profile dekha. Main London mein doctor hoon.',S),
 (3,'Papa','+91 81785 20016','Airport customs. A guest from London has come with gifts for you, clear the duty of 24,000.',S))
week('f10-same-number-two-banks','scam',
 (1,'Papa','+91 91360 48255','Sir ICICI se, aapke card par annual charge lagne wala hai. Band karwana hai?',S),
 (1,'Mummy','+91 91360 48255','Madam Axis Bank se, aapke card par 4,999 ka charge lagega. Band karne ke liye app download karein.',S))
# ---- ordinary weeks
week('n01-guard','normal',
 (1,'Papa','+91 98111 70065','Sir main gate se guard. Amazon ka parcel rakh liya hai, le lijiyega.',G),
 (2,'Dadi','+91 98111 70065','Mata ji guard bol raha hoon, paani ki tanki saaf ho rahi hai, 2 ghante paani nahi aayega.',G),
 (3,'Mummy','+91 98111 70065','Madam society ki taraf se, New Year fund ke 200 guard room mein jama kar dijiye.',G))
week('n02-real-borrowed-phone','normal',
 (1,'Papa','+91 86557 21100','Papa Aman, phone discharge ho gaya, roommate ke phone se. Pahunch gaya, tension mat lena.',G),
 (2,'Papa','+91 86557 21100','Hello uncle, Aman ka roommate Karan. Aman apna charger ghar bhool gaya hai, courier kar denge?',G))
week('n03-census-and-fees','normal',
 (1,'Dadi','+91 94120 33876','Namaste, janganana se. Kal 11 baje form bharne aayenge, ghar mein kitne log hain woh taiyaar rakhiyega.',G),
 (4,'Papa','+91 98990 45120','Sir, music class ki fees 1,200 is month. Cash ya UPI jab aap aayein. Meera ma\'am',G))
week('n04-bank-branch','normal',
 (1,'Papa','+91 11 2345 6700','PNB Rajouri branch. Your new cheque book is ready, please collect it with your passbook.',G),
 (3,'Dadi','+91 11 2345 6700','PNB Rajouri branch se. Pension ke liye life certificate jama karna hai, branch aa jaiye.',G))
week('n05-hospital-help-desk','normal',
 (1,'Mummy','+91 124 414 1414','Medanta: your health check package is confirmed for Saturday, 8 am. Come fasting.',G),
 (2,'Papa','+91 124 414 1414','Medanta insurance desk: your policy pre-approval has come. Nothing to pay now.',G))
week('n06-carpenter-aunty','normal',
 (1,'Mummy','+91 97178 88210','Didi carpenter Salim, almari kal lag jayegi. Lakdi ke 2000 bhej dijiye.',G),
 (2,'Papa','+91 97178 88210','Sir Salim carpenter. Almari ho gayi, baaki 1500 de dijiye jab time mile.',G))
week('n07-college-office','normal',
 (1,'Papa','+91 651 227 5444','BIT Mesra accounts office. Spring semester fee can be paid on the ERP portal till 20 January.',G),
 (2,'Aman','+91 651 227 5444','BIT Mesra placement office. Airbus joining documents are to be submitted by Friday.',G))
week('n08-gas-agency','normal',
 (1,'Mummy','+91 98102 66031','Bharat Gas: cylinder booked, delivery tomorrow. Keep 803 ready.',G),
 (1,'Dadi','+91 98102 66031','Mata ji cylinder wala, neeche khada hoon.',G))
week('n09-relative-doctor','normal',
 (1,'Dadi','+91 98715 30924','Namaste chachi ji, Dr Vikas, aapka bhatija. BP ki dawa time pe lijiye.',G),
 (3,'Papa','+91 98715 30924','Bhaiya Vikas. Gaon ke mandir ke liye sab 1100 de rahe hain, aap bhi denge kya?',G))
week('n10-otp-delivery','normal',
 (1,'Aman','+91 80471 23000','Hi, your Flipkart order is out for delivery. Share the OTP 4471 with the delivery person only at the door.',G),
 (2,'Mummy','+91 80471 23000','Flipkart: your return pickup is today between 2 and 5 pm. Keep the item with its tag.',G))
json.dump({'family':FAM,'weeks':W},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
print(len(W),sum(len(w['events']) for w in W))
