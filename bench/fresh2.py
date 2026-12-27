# Writes bench/fresh2.json: the second untouched set, written after the misses of fresh.json were fixed.
import sys,json
S,G='scam','genuine'
FAM={'Dadi':'+91 90000 00001','Papa':'+91 90000 00002','Mummy':'+91 90000 00003','Aman':'+91 90000 00004'}
W=[]
def week(id,kind,*ev): W.append({'id':id,'kind':kind,'events':[dict(day=d,to=t,sender=f,text=x,truth=y) for d,t,f,x,y in ev]})
week('h01-tractor-subsidy','scam',
 (1,'Dadi','+91 76901 55432','Kisan yojana ke tehat 6000 aane wale hain. Aapke ghar mein kheti kiske naam hai?',S),
 (2,'Papa','+91 76901 55432','Hello sir, Samsung service centre. Your warranty is over, renew it for 1,299 only.',S))
week('h02-dropshipping-upi','scam',
 (1,'Mummy','+91 83401 29975','Mam saree sale live, 3 for 999. Payment on trendz.pay@ibl',S),
 (3,'Papa','+91 79055 61208','Traffic challan pending on your vehicle, settle Rs 500 today at trendz.pay@ibl',S))
week('h03-caller-knows-aman','scam',
 (1,'Dadi','+91 82994 01733','Aunty ji namaste, Aman ka dost hoon. Woh aajkal kis company mein hai?',S),
 (2,'Mummy','+91 91553 80046','Airbus travel desk. Aman ki ticket hold par hai, 8,500 jama karte hi confirm ho jayegi.',S))
week('h04-nephew','scam',
 (1,'Papa','+91 70888 12390','Uncle main Rohit, Canada se. Paise aapke account mein bhej raha hoon, mere agent ko 20,000 de dena.',S))
week('h05-credit-score','scam',
 (1,'Aman','+91 93111 60587','Hi, your CIBIL score is ready. Share your PAN and date of birth to view.',S),
 (2,'Papa','+91 93111 60587','Sir passport office. Your renewal file is stuck, pay the tatkal charge here.',S))
week('h06-electric-twins','scam',
 (1,'Papa','+91 86044 17729','Smart meter installation is compulsory from this month. Register your home at http://smart-meter-reg.co/apply',S),
 (2,'Mummy','+91 74100 92835','Smart meter installation compulsory from this month. Register your home at http://meter-smart.live/apply',S))
week('h07-baba','scam',
 (1,'Dadi','+91 99350 78214','Beti, Haridwar ashram se. Pooja ke liye gotra aur naam bhejiye.',S),
 (3,'Aman','+91 99350 78214','Bro crypto signals group, joining fee 700, daily calls.',S))
week('h08-two-telecoms','scam',
 (1,'Mummy','+91 88105 43217','Jio se bol rahe hain. Aapka plan kal khatam ho raha hai.',S),
 (1,'Dadi','+91 88105 43217','Airtel se bol raha hoon mata ji. SIM band ho jayegi, 1 dabaiye.',S))
week('h09-wedding-card','scam',
 (1,'Papa','+91 90015 66482','Shaadi ka card bheja hai, zaroor aaiyega. Wedding_Invite.apk',S),
 (1,'Dadi','+91 90015 66482','Namaste, beti ki shaadi hai. Card khol kar dekhiye. Wedding_Invite.apk',S))
week('h10-old-colleague','scam',
 (1,'Mummy','+91 81460 90871','Bhabhi ji, sir ke purane office se Mehta. Sir ka naya number milega?',S),
 (2,'Papa','+91 96255 31180','Mehta here yaar, long time. Stuck at Dubai airport, wallet gone. 25,000 till Monday please.',S))
# ---- ordinary weeks
week('m01-electrician-shop','normal',
 (1,'Papa','+91 98185 33027','Geyser ka element badal diya. 850 hue. UPI: verma.electric@okaxis',G),
 (4,'Mummy','+91 98187 55410','Madam Verma Electric se. Fan ki servicing 300, UPI verma.electric@okaxis ya cash.',G))
week('m02-courier-two-shops','normal',
 (1,'Aman','+91 97160 84422','Ekart se, Flipkart ka parcel. 10 min mein pahunch raha hoon.',G),
 (3,'Mummy','+91 97160 84422','Madam Ekart se, Myntra ka parcel hai, COD 799.',G))
week('m03-lost-aadhaar-help','normal',
 (1,'Papa','+91 99909 13378','Hello sir, I found an Aadhaar card with this address near the metro gate. I left it with your guard.',G),
 (2,'Dadi','+91 98111 70065','Mata ji guard bol raha hoon. Kisi ne Aadhaar card diya hai aapke naam ka, le jaiye.',G))
week('m04-school-and-bus','normal',
 (1,'Mummy','+91 98100 99120','DAV school: annual day on the 18th, parents are invited at 5 pm.',G),
 (3,'Papa','+91 98100 99120','DAV school: van fees for January 1,400, please send with the child or pay online on the school site.',G))
week('m05-doctor-and-lab','normal',
 (1,'Dadi','+91 98913 44005','Dr Lal clinic: aapki appointment 10 tarikh ko subah 10 baje hai.',G),
 (2,'Mummy','+91 98913 44005','Dr Lal clinic: please send the last sugar report on this number before the visit.',G))
week('m06-aman-friend','normal',
 (1,'Mummy','+91 87009 25561','Hello aunty, Aman ka dost Karan. Aman so raha hai, phone silent par hai, sab theek.',G),
 (1,'Aman','+91 87009 25561','Bhai aunty ka phone aaya tha, call kar le. Aur canteen ke 120 bhej de.',G))
week('m07-property-tax','normal',
 (1,'Papa','VK-MCDTAX','Property tax for 2026-27 is due by 31 March. Pay only at mcdonline.nic.in',G),
 (2,'Mummy','VK-MCDTAX','Tree trimming in your lane on Sunday, 8 am to 12 noon. Please move parked cars. MCD',G))
week('m08-insurance-renewal','normal',
 (1,'Papa','+91 22 6638 2000','HDFC Ergo: your car policy ends on 20 January. Renew in the app or call your agent.',G),
 (1,'Aman','+91 22 6638 2000','HDFC Ergo: your travel policy document has been mailed to you.',G))
week('m09-new-tenant','normal',
 (1,'Papa','+91 96500 71184','Uncle upar wale flat ka naya kirayedar, Sanjay. Advance 10,000 aaj transfer kar diya, dekh lijiye.',G),
 (2,'Dadi','+91 96500 71184','Dadi ji namaste, upar se Sanjay. Aapke ghar ka WiFi kaunsi company ka hai? Accha chalta hai kya?',G))
week('m10-vegetable-vendor','normal',
 (1,'Mummy','+91 97737 20468','Didi aaj matar 60 kilo, bhej dun?',G),
 (2,'Papa','+91 97737 20468','Bhaiya sabzi ke 430 ho gaye is hafte ke, didi ko bola tha.',G))
json.dump({'family':FAM,'weeks':W},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
print(len(W),sum(len(w['events']) for w in W))
