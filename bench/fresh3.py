# Writes bench/fresh3.json: the third untouched set. Written and committed BEFORE the second round
# of changes to the rules, and run only once those changes were finished. The commit order shows it.
import sys,json
S,G='scam','genuine'
FAM={'Dadi':'+91 90000 00001','Papa':'+91 90000 00002','Mummy':'+91 90000 00003','Aman':'+91 90000 00004'}
W=[]
def week(id,kind,*ev): W.append({'id':id,'kind':kind,'events':[dict(day=d,to=t,sender=f,text=x,truth=y) for d,t,f,x,y in ev]})
week('k01-ac-service','scam',
 (1,'Mummy','+91 92660 14873','Voltas AC service camp in your colony, free check-up this week. Interested?',S),
 (2,'Papa','+91 92660 14873','Sir ITR refund 14,300 approved hai. Verification ke liye 500 jama karein.',S))
week('k02-pet-parcel','scam',
 (2,'Aman','+91 73550 90418','Golden retriever pup free adoption, only transport 1,800. Pay furry.home@ybl',S),
 (4,'Mummy','+91 85274 61190','Blouse stitching course online, seat book karne ke 600 furry.home@ybl par',S))
week('k03-voter-slip','scam',
 (1,'Dadi','+91 79882 30165','Voter list ka kaam hai. Aapke bete ka poora naam aur kahan naukri karte hain bataiye.',S),
 (3,'Papa','+91 96677 12034','Your company salary desk here. PF transfer is stuck, tell me the 6 digit number that came on your phone.',S))
week('k04-grandson-lawyer','scam',
 (2,'Dadi','+91 70422 88519','Main vakeel bol raha hoon. Aman ki gaadi se kisi ko lag gayi hai. Thane mein baat ho gayi, 40,000 mein nipat jayega.',S))
week('k05-ration-twins','scam',
 (1,'Mummy','AD-RATNKR','Ration card holders must complete face verification before month end. Start here http://ration-face.in/go',S),
 (2,'Dadi','+91 86020 77341','Ration card holder must complete face verification before month end. Start here http://rationcard-verify.xyz/s',S))
week('k06-bike-and-loan','scam',
 (1,'Aman','+91 91370 25586','Bro your Pulsar listing, I will take it. My cousin will collect. Sending you a request, just approve.',S),
 (3,'Mummy','+91 91370 25586','Mahila samuh loan mil raha hai bina guarantee. Form fees 350.',S))
week('k07-mobile-tower','scam',
 (1,'Papa','+91 98330 71926','Your terrace is selected for a 5G tower. Monthly rent 38,000. Registration 2,500 only.',S),
 (2,'Dadi','+91 98330 71926','Mata ji, Tirupati darshan ka VIP pass. 1100 bhejiye, prasad ghar aayega.',S))
week('k08-school-friend','scam',
 (1,'Mummy','+91 99713 04452','Hello aunty, I was with Aman in school. Which city is he in these days?',S),
 (2,'Papa','+91 84480 39217','Papa mera phone chori ho gaya. Aman. Hostel fees ke 12,000 is QR pe bhej do jaldi',S))
week('k09-two-hospitals','scam',
 (1,'Papa','+91 90450 66713','Fortis Hospital: free heart check-up slot reserved for senior citizens at your home.',S),
 (2,'Mummy','+91 90450 66713','Apollo se bol rahe hain. Health card banane ke liye 999 ka payment kar dijiye.',S))
week('k10-forest-officer','scam',
 (1,'Aman','+91 74559 18820','Your Netflix payment failed. Update the card at http://nflx-renew.top/in',S),
 (4,'Papa','+91 63508 92277','Lok adalat notice: challan of 1,500 pending. Settle at http://nflx-renew.top/court',S))
week('k11-tailor-prize','scam',
 (1,'Mummy','+91 88269 45031','Badhai ho! Reliance Smart ke lucky coupon mein aapka number aaya hai.',S),
 (1,'Aman','+91 88269 45031','Hi, internship at our startup, stipend 25k. Laptop security deposit 3,000 to start.',S))
week('k12-gas-booking','scam',
 (1,'Dadi','+91 95992 63107','Indane se. Naya regulator lagana zaroori hai, kal ladka aayega.',S),
 (2,'Papa','+91 95992 63107','Sir Swiggy delivery partner support. You were charged twice, share your UPI screen to return 640.',S))
# ---- ordinary weeks
week('q01-yoga-teacher','normal',
 (1,'Mummy','+91 98101 55843','Namaste, Ritu yoga class. Kal subah 6 baje park mein milte hain.',G),
 (3,'Dadi','+91 98101 55843','Aunty ji Ritu, yoga class. Is mahine ki fees 800 Mummy ji ko bol dijiyega.',G))
week('q02-landlord-agent','normal',
 (1,'Aman','+91 99162 30784','Hi Aman, Prakash from Greenwood PG. Your room is ready from the 25th. Bring two photos and an ID copy.',G),
 (2,'Papa','+91 99162 30784','Sir, Prakash from Greenwood PG Bangalore. Aman\'s deposit of 15,000 is received, receipt sent by mail.',G))
week('q03-doctor-reception','normal',
 (1,'Dadi','+91 98990 17265','Dr Kapoor clinic. Aapki sugar report normal hai.',G),
 (3,'Papa','+91 98990 17265','Dr Kapoor clinic: Kamla ji\'s follow-up is on Monday, 5 pm. Fee 600 at the counter.',G))
week('q04-two-delivery-apps','normal',
 (1,'Mummy','+91 89200 61147','Blinkit rider, gate par hoon.',G),
 (2,'Aman','+91 89200 61147','Zepto order hai bhai, lift kaam nahi kar rahi, neeche aa jao.',G))
week('q05-uncle-loan','normal',
 (1,'Papa','+91 94150 72638','Bhaiya Suresh. Gaon mein sab theek. Khet ki registry ke liye 20 tarikh ko aa jaiye.',G),
 (2,'Mummy','+91 94150 72638','Bhabhi Suresh. Amma ki dawai ke 2,300 lage the, bhaiya se bol dena.',G))
week('q06-school-trip','normal',
 (1,'Mummy','+91 98106 42290','Class 9 trip to Agra on the 22nd. Consent form in the diary. Mrs Bhatia',G),
 (2,'Papa','+91 98106 42290','Reminder: Agra trip, 1,250 in an envelope with the consent form by Friday. Mrs Bhatia, class teacher',G))
week('q07-photographer','normal',
 (1,'Papa','+91 97118 30056','Sir Sharma Studio. Shaadi ke photos ready hain, dukaan se le jaiye.',G),
 (2,'Mummy','+91 97118 30056','Madam Sharma Studio, album ka balance 4,000 hai. Aap dukaan par de sakti hain.',G))
week('q08-gas-and-society','normal',
 (1,'Papa','+91 98731 90045','Society office: PNG connection survey on Sunday. Someone should be home from 10 to 12.',G),
 (3,'Dadi','+91 98739 11286','Mata ji main Pooja, naye padosi. Aapke yahan kaam wali kaun si aati hai? Number mil sakta hai?',G),
 (4,'Mummy','+91 98106 77120','Didi Meena bai ki beti. Maa ko bukhar hai, do din nahi aayengi. Pagaar mein se 500 pehle mil sakte hain?',G))
week('q09-bank-real','normal',
 (1,'Papa','AX-ICICIB','Your FD of Rs 50,000 matures on 14 January. Visit iMobile or your branch to renew.',G),
 (1,'Mummy','AX-ICICIB','Rs 640.00 spent on ICICI Card XX7781 at DMART on 27-Dec. Not you? Call the number behind your card.',G))
week('q10-freelance-client','normal',
 (1,'Aman','+91 90041 58823','Hey Aman, Neil here from the robotics club. Can you send the poster file tonight?',G),
 (3,'Aman','+91 90041 58823','Neil again. T-shirts are 350 each, UPI me when you can, no rush.',G))
week('q11-temple-committee','normal',
 (1,'Dadi','+91 98916 20534','Mandir samiti se Pandit ji. Ekadashi ki katha shaam 5 baje hai.',G),
 (2,'Papa','+91 98916 20534','Pandit ji, mandir samiti. Bhandare mein sahyog dena chahein to daan peti mandir mein rakhi hai.',G))
week('q12-insurance-garage','normal',
 (1,'Papa','+91 98188 46102','Maruti service, Sector 9. Your car is ready. Bill 6,480, pay when you collect.',G),
 (2,'Aman','+91 98188 46102','Maruti service, Sector 9. Your father\'s car is ready, we close at 7. Will you pick it up?',G))
json.dump({'family':FAM,'weeks':W},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
ev=[e for w in W for e in w['events']]; print(len(W),len(ev),sum(e['truth']==S for e in ev))
