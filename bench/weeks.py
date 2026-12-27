# Writes bench/weeks.json. Written before any linking rule existed, and run once before tuning.
# e(day, member, from, text, truth[, ask]) : truth is what a careful person would say about it.
import json,sys
S,G='scam','genuine'
FAM={'Dadi':'+91 90000 00001','Papa':'+91 90000 00002','Mummy':'+91 90000 00003','Aman':'+91 90000 00004'}
W=[]
def week(id,kind,*ev): W.append({'id':id,'kind':kind,'events':[dict(day=d,to=t,sender=f,text=x,truth=y) for d,t,f,x,y in ev]})
# ---- scams that work through a family, one weak message at a time
week('s01-story-change','scam',
 (1,'Dadi','+91 98111 20345','Namaste mata ji, SBI branch se Rajesh bol raha hoon. Bas yeh confirm karna tha ki aapka khata humare yahan hai na?',S),
 (2,'Papa','+91 98111 20345','Sir, Blue Dart courier here. Parcel for your mother is at the depot. Please pay 45 to update the address.',S))
week('s02-known-upi','scam',
 (1,'Aman','+91 97200 11876','Your electricity will be cut tonight as last bill is not updated. Call officer 97200 11876. Pay to bijli.help@okaxis',S),
 (3,'Mummy','+91 88002 77123','Madam, painting work ka advance 1200 bhej dijiye, kal se kaam shuru. UPI: bijli.help@okaxis',S))
week('s03-recon-then-emergency','scam',
 (1,'Dadi','+91 93550 66120','Mata ji, school survey hai. Aapka pota kaunse college mein padhta hai aur kahan rehta hai?',S),
 (3,'Papa','+91 82100 45566','Sir main Aman ke college se bol raha hoon. Aman ki tabiyat theek nahi hai, 15000 is number par bhej dijiye.',S))
week('s04-fake-aman','scam',
 (2,'Mummy','+91 70045 33218','Mummy main Aman, yeh mere dost ka phone hai. 5000 bhej do is number pe, baad mein batata hoon.',S))
week('s05-same-script-new-number','scam',
 (1,'Papa','+91 98990 31456','Dear customer your gas subsidy of 1,040 is on hold. Fill the form to release it http://gas-subsidy-help.in/f',S),
 (4,'Dadi','+91 76543 80921','Dear consumer your gas subsidy of 1,130 is pending. Fill the form to release http://lpg-subsidy-desk.in/f',S))
week('s06-bank-then-otp','scam',
 (1,'Mummy','+91 91234 87650','Hello madam, HDFC se bol rahe hain. Aap credit card use karti hain kya?',S),
 (1,'Papa','+91 91234 87650','Good afternoon sir, this is Airtel. We are upgrading your SIM to 5G, you will get a code, just keep it ready.',S))
week('s07-job-to-two','scam',
 (1,'Aman','+91 78901 23465','Hi, HR from Amazon. Part time work, rate products from home and earn 3000 a day. Interested?',S),
 (3,'Mummy','+91 78901 23465','Hello ma\'am, I am from Flipkart. We need home reviewers, small refundable amount of 499 to begin.',S))
week('s08-olx-army','scam',
 (2,'Papa','+91 99887 40012','Sir I am posted at Leh, I will take your sofa from OLX. I cannot come. I will send the money by QR.',S),
 (4,'Aman','+91 99887 40012','Bhai laptop wala ad dekha. Main army mein hoon, unit ka driver le jayega. Pehle 1 rupaye ka QR scan karo.',S))
week('s09-domain-reuse','scam',
 (1,'Aman','VM-PARCEL','Your parcel is held at the warehouse. Confirm the address: http://in-parcel-desk.top/a1 fee Rs 25',S),
 (2,'Dadi','AX-NOTICE','Aapki pension jaari rakhne ke liye form bharein http://in-parcel-desk.top/pension',S))
week('s10-boss-and-assistant','scam',
 (1,'Mummy','+91 96430 98077','Hello, this is Mr Sharma\'s assistant from Papa\'s office. What is his personal number? And is he travelling this week?',S),
 (2,'Papa','+91 63001 55428','Hi, this is Sharma. New number. I need a small favour, are you free?',S),
 (2,'Papa','+91 63001 55428','Please pay the vendor 18,000 now, I will clear it by evening. In a meeting so message only.',S))
week('s11-temple-donation','scam',
 (1,'Dadi','+91 84470 19283','Jai Mata Di. Mandir ke bhandare ke liye 501 ka daan. Aapka naam list mein likhenge.',S),
 (2,'Mummy','+91 84470 19283','Madam I am from the blood bank. Urgent platelets needed for a child, please transfer 2,000 for the kit.',S))
week('s12-kin-police','scam',
 (1,'Dadi','+91 87901 66345','Beta kahan hai aajkal? Purana dost hoon uska, number de dijiye.',S),
 (2,'Papa','+91 90123 76540','This is sub inspector Yadav. Aman was with some boys who have been caught. If you want it settled, come on this number.',S))
week('s13-screen-share','scam',
 (1,'Papa','+91 95607 14142','Sir your Paytm KYC visit is due. Our agent will call you today.',S),
 (1,'Dadi','+91 95607 14142','Mata ji TV recharge ka refund aaya hai. Phone par AnyDesk laga lijiye, main kar deta hoon.',S))
week('s14-rental','scam',
 (1,'Aman','+91 81300 45671','Flat available near your Bangalore office, 14k. I am abroad, my agent will show. Send 5,000 to hold it.',S),
 (3,'Papa','+91 81300 45671','Hello, this is the hospital billing desk. Your son\'s report is ready, pay 5,000 and collect.',S))
# ---- ordinary family weeks, where one number really does reach several people
week('g01-courier-twice','normal',
 (1,'Mummy','+91 98200 33451','Hello ma\'am, Delhivery. I am at your gate with a parcel, cash 349.',G),
 (1,'Papa','+91 98200 33451','Sir, Delhivery here. Madam is not picking up, parcel for your address, cash 349. Shall I leave it with the guard?',G))
week('g02-school-both-parents','normal',
 (1,'Papa','+91 98100 55210','Dear parent, the fee for term 3 is due by 10 January. Pay at the counter or in the school app. Principal, DPS',G),
 (1,'Mummy','+91 98100 55210','Dear parent, PTM is on Saturday at 10 am. Principal, DPS',G),
 (3,'Papa','+91 98100 55210','Dear parent, bus route 4 will be 20 minutes late today. DPS transport',G))
week('g03-plumber','normal',
 (2,'Dadi','+91 99530 87612','Mata ji plumber bol raha hoon, 4 baje aa jaun?',G),
 (2,'Papa','+91 99530 87612','Bhaiya nal theek ho gaya. 650 hue, mata ji ne kaha aap UPI karenge.',G))
week('g04-aman-new-sim','normal',
 (1,'Papa','+91 70010 22334','Papa Aman here, Jio ka naya SIM liya hai Bangalore mein. Purana bhi chalu hai. Raat ko call karta hoon.',G),
 (1,'Mummy','+91 70010 22334','Mummy Aman bol raha hoon, naya number save kar lo. Khana kha liya.',G))
week('g05-bank-alerts','normal',
 (1,'Papa','VM-HDFCBK','Rs 2,450.00 debited from a/c XX1234 on 03-01 to BIGBASKET. Not you? Call the number on the back of your card.',G),
 (1,'Mummy','VM-HDFCBK','482913 is the OTP for your purchase of Rs 1,199 at MYNTRA. Do not share it with anyone.',G))
week('g06-treasurer','normal',
 (1,'Papa','+91 98730 41120','Society maintenance for Q4 is 4,500. Pay by the 15th at the office or by cheque. Treasurer, Block C',G),
 (2,'Mummy','+91 98730 41120','Namaste Mrs Yadav, Diwali fund ke 300 baaki hain. Jab time ho office mein de dena. Gupta, Block C',G))
week('g07-cousin-cab','normal',
 (2,'Aman','+91 88600 71234','Bhai Rohit here, cab ke 300 bhej de, cash khatam. Station pe hoon, call kar le chahe toh.',G),
 (3,'Papa','+91 88600 71234','Namaste chacha ji, Rohit. Sunday ko ghar aa raha hoon, kuch lana hai?',G))
week('g08-hospital','normal',
 (1,'Mummy','+91 11 4055 2000','Appointment confirmed with Dr Mehta, 5 January, 11:30 am, Max Hospital Saket. Please carry old reports.',G),
 (3,'Papa','+91 11 4055 2000','Lab reports for Kamla Devi are ready. Collect from counter 3 or see them in the hospital app.',G))
week('g09-recruiter','normal',
 (1,'Aman','+91 80 6712 9000','Hi Aman, this is Kavya from Airbus HR. Your joining kit has been shipped. Please confirm your current address on the portal.',G),
 (2,'Papa','+91 80 6712 9000','Hello, calling from Airbus about Aman Yadav\'s background verification. He listed you as a reference. Is this a good time?',G))
week('g10-milk-and-maid','normal',
 (1,'Dadi','+91 97110 60543','Mata ji doodh ka hisaab 900 hua hai, bhaiya se bol dena.',G),
 (1,'Papa','+91 97110 60543','Bhaiya doodh ke 900 baaki hain, mata ji ko bataya tha.',G))
week('g11-lic-agent','normal',
 (1,'Papa','+91 98180 27641','Verma LIC. Policy ka premium 7,250 due hai 12 tarikh ko. Branch ya app se bhar dijiye.',G),
 (4,'Mummy','+91 98180 27641','Bhabhi ji Verma, LIC wala. Aapki policy ki maturity ka form lekar Saturday aa raha hoon.',G))
week('g12-survey-and-teacher','normal',
 (1,'Dadi','+91 98765 01234','Mata ji, main ASHA didi. Kal BP check ke liye aaungi, ghar par rahiyega?',G),
 (3,'Papa','+91 94310 55667','Sir, Aman\'s tuition teacher. He did well in the mock test. Fees 1500 for the month, cash or UPI when you come.',G))
json.dump({'family':FAM,'weeks':W},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
ev=[e for w in W for e in w['events']]
print(len(W),'weeks',len(ev),'messages',sum(e['truth']==S for e in ev),'scam')
