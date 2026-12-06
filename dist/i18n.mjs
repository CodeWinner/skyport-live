// Stage and control-panel text. Space and World routes = English stage; Vietnam route = Vietnamese stage.
// Every line a viewer can see on the stage goes through here.
export const STR={
 en:{
  // departures board
  boardTitle:'◉  LAUNCH SCHEDULE',nowBoarding:'NOW BOARDING',lastCall:'LAST CALL',closing:'FINAL BOARDING',mission:'MISSION',gate:'PAD',boarded:'CREW BOARDED',
  priority:'★  BUSINESS BOARDING',giftFirst:'Send a gift to board first ✦',more:n=>`+${n} more`,
  boardIn:(n,t)=>`${n} · you board in ~${t}`,checkInName:n=>`${n} · comment or tap ♥ to check in`,checkIn:'Comment or tap ♥ to check in',
  // terminal floor
  cafe:'☕ ZERO-G CAFÉ',cafeSign:'FLOATING COFFEE',economy:'ECONOMY',priorityLane:'BUSINESS',lounge:'♛ VIP LOUNGE',padGate:g=>`PAD ${g}`,
  laneEco:'✦ COMMENT OR ♥',laneVip:'✦ SEND A GIFT',upgrade:'✦ UPGRADE YOUR SEAT',
  legend:['Premium pass','Business class','First class','+80 seats surprise'],
  tiers:['ECONOMY','PREMIUM','BUSINESS','FIRST CLASS'],
  // boarding pass
  passTitles:['SPACE BOARDING PASS','PREMIUM PASS','BUSINESS CLASS','FIRST CLASS'],passenger:'PASSENGER',destination:'DESTINATION',
  passLine:(f,g)=>`MISSION ${f}  ·  PAD ${g}`,seat:'SEAT',stamp:'CLEARED',stampTop:'FOR LAUNCH',
  // speech bubbles (must match the recorded attendant lines)
  welcomeName:n=>`Welcome aboard, ${n}!`,
  speech:{ticket:['Passport, please!','Boarding pass, please!'],frequent:['Frequent flyer!'],board:['Boarding!','Have a nice flight!','Enjoy your trip!'],gift:['Thank you!'],follow:['Thanks for the follow!'],cafe:['Enjoy the lounge!'],welcome:['Welcome aboard!'],surprise:['Surprise! +80 seats!']},
  toastGift:(c,t)=>`sent ${c} coin${c>1?'s':''} · ${t}`,toastFollow:'Thanks for the follow',toastWelcome:'Welcome aboard!',
  lastCallStrip:(g,t)=>`⚠  LAST CALL · PAD ${g} · ${t}`,finalTop:(n,d)=>`+${n} PASSENGERS  ·  ✦ ${d}`,finalTitle:'FINAL BOARDING',
  surpriseBy:n=>`${n} opened a surprise launch`,surpriseTitle:'+80 SEATS!',paused:'PAUSED',pausedSub:'The launch will resume shortly',
  tips:['COMMENT ANYTHING TO JOIN THE LAUNCH QUEUE','🌹 1+ PREMIUM  ·  🎁 10+ BUSINESS  ·  👑 99+ FIRST CLASS','COMMENT  CAFE  TO RELAX  ·  COMMENT AGAIN TO REJOIN','EVERY DESTINATION  ·  A NEW PASSPORT STAMP  ·  COMMENT  PASSPORT'],
  // cabin + arrival
  cabinHeader:(f,d,n)=>`${f}  →  ${d}  ·  ${n} PASSENGERS`,seatbelts:'⛓  FASTEN SEATBELTS',moreOnBoard:n=>`+${n} MORE ON BOARD`,prepare:'PREPARE FOR LAUNCH',
  arrived:'ARRIVED',arrivalLine:(f,n,c)=>`MISSION ${f}  ·  ${n} PASSENGERS  ·  ${c}`,passport:'PASSPORT',flightN:n=>`FLIGHT ${n}`,
  top:'★  TOP PASSENGERS  ★',nextSoon:'Next flight boards soon — comment or tap ♥ to check in!',memory:'A new stamp. A new memory.',
  onBoardN:n=>`${n} PASSENGERS ON BOARD`,flyingTo:d=>`✦ NOW FLYING TO ${d}`,placeLine:d=>d.countryEn?`${d.countryEn}  ·  ${d.iata}`:d.province,highlight:d=>`Highlight: ${d.highlightEn||d.highlight}`,
 },
 vi:{
  boardTitle:'◉  DEPARTURES',nowBoarding:'BOARDING',lastCall:'LAST CALL',closing:'FINAL BOARDING',mission:'FLIGHT',gate:'GATE',boarded:'BOARDED',
  priority:'★  BUSINESS BOARDING',giftFirst:'Tặng quà để được lên máy bay trước ✦',more:n=>`+${n} người nữa`,
  boardIn:(n,t)=>`${n} · lên máy bay sau ~${t}`,checkInName:n=>`${n} · bình luận hoặc thả ♥ để check-in`,checkIn:'Bình luận hoặc thả ♥ để check-in',
  cafe:'☕ CÀ PHÊ SỮA ĐÁ',cafeSign:'CÀ PHÊ PHIN',economy:'ECONOMY',priorityLane:'BUSINESS',lounge:'♛ VIP LOUNGE',padGate:g=>`GATE ${g}`,
  laneEco:'✦ BÌNH LUẬN HOẶC ♥',laneVip:'✦ TẶNG QUÀ',upgrade:'✦ NÂNG HẠNG GHẾ',
  legend:['Premium','Business class','First class','+80 ghế bất ngờ'],
  tiers:['ECONOMY','PREMIUM','BUSINESS','FIRST CLASS'],
  passTitles:['BOARDING PASS','PREMIUM','BUSINESS CLASS','FIRST CLASS'],passenger:'PASSENGER',destination:'DESTINATION',
  passLine:(f,g)=>`FLIGHT ${f}  ·  GATE ${g}`,seat:'SEAT',stamp:'BOARDED',stampTop:'CHECKED',
  welcomeName:n=>`Chào mừng ${n}!`,
  speech:{ticket:['Cho xem hộ chiếu nhé!','Vui lòng cho xem vé!'],frequent:['Khách quen đây rồi!'],board:['Mời lên máy bay!','Chúc chuyến bay vui vẻ!','Đi chơi vui nha!'],gift:['Cảm ơn bạn nhiều!'],follow:['Cảm ơn bạn đã follow!'],cafe:['Mời bạn ly cà phê!'],welcome:['Chào mừng bạn!'],surprise:['Bất ngờ! Thêm 80 ghế!']},
  toastGift:(c,t)=>`tặng ${c} xu · ${t}`,toastFollow:'Cảm ơn bạn đã follow',toastWelcome:'Chào mừng bạn!',
  lastCallStrip:(g,t)=>`⚠  LAST CALL · GATE ${g} · ${t}`,finalTop:(n,d)=>`+${n} HÀNH KHÁCH  ·  ✦ ${d}`,finalTitle:'FINAL BOARDING',
  surpriseBy:n=>`${n} vừa mở thêm chuyến bất ngờ`,surpriseTitle:'+80 GHẾ!',paused:'TẠM DỪNG',pausedSub:'Chuyến bay sẽ tiếp tục ngay',
  tips:['BÌNH LUẬN BẤT KỲ ĐỂ VÀO HÀNG LÊN MÁY BAY','🌹 1+ PREMIUM  ·  🎁 10+ BUSINESS  ·  👑 99+ FIRST CLASS','BÌNH LUẬN  CÀ PHÊ  ĐỂ NGHỈ  ·  BÌNH LUẬN LẠI ĐỂ VÀO HÀNG','MỖI ĐIỂM ĐẾN  ·  MỘT CON DẤU  ·  BÌNH LUẬN  HỘ CHIẾU ĐỂ XEM'],
  cabinHeader:(f,d,n)=>`${f}  →  ${d}  ·  ${n} HÀNH KHÁCH`,seatbelts:'⛓  FASTEN SEATBELTS',moreOnBoard:n=>`+${n} NGƯỜI NỮA TRÊN MÁY BAY`,prepare:'PREPARE FOR TAKEOFF',
  arrived:'ARRIVED',arrivalLine:(f,n,c)=>`FLIGHT ${f}  ·  ${n} HÀNH KHÁCH  ·  ${c}`,passport:'PASSPORT',flightN:n=>`FLIGHT ${n}`,
  top:'★  HÀNH KHÁCH NỔI BẬT  ★',nextSoon:'Chuyến sau sắp mở — bình luận hoặc thả ♥ để check-in!',memory:'Một con dấu mới. Một kỷ niệm mới.',
  onBoardN:n=>`${n} HÀNH KHÁCH TRÊN MÁY BAY`,flyingTo:d=>`✦ ĐANG BAY ĐẾN ${d}`,placeLine:d=>d.province===d.title?'Việt Nam':`Thuộc ${d.province}`,highlight:d=>`Nổi bật: ${d.highlight}`,
 },
};
// World route: English stage in airline wording (departures, gates, flights) instead of the space wording.
// Same keys as STR.en; the speech bubbles stay the recorded English attendant lines.
STR.world={...STR.en,
 boardTitle:'◉  DEPARTURES',nowBoarding:'BOARDING',mission:'FLIGHT',gate:'GATE',boarded:'BOARDED',
 cafe:'☕ AIRPORT CAFÉ',cafeSign:'FRESH COFFEE',padGate:g=>`GATE ${g}`,
 passTitles:['BOARDING PASS','PREMIUM','BUSINESS CLASS','FIRST CLASS'],passLine:(f,g)=>`FLIGHT ${f}  ·  GATE ${g}`,stamp:'BOARDED',stampTop:'CHECKED',
 lastCallStrip:(g,t)=>`⚠  LAST CALL · GATE ${g} · ${t}`,surpriseBy:n=>`${n} opened a surprise flight`,pausedSub:'The flight will resume shortly',
 tips:['COMMENT ANYTHING TO JOIN THE BOARDING QUEUE','🌹 1+ PREMIUM  ·  🎁 10+ BUSINESS  ·  👑 99+ FIRST CLASS','COMMENT  CAFE  TO RELAX  ·  COMMENT AGAIN TO REJOIN','EVERY CITY  ·  A NEW PASSPORT STAMP  ·  COMMENT  PASSPORT'],
 prepare:'PREPARE FOR TAKEOFF',arrivalLine:(f,n,c)=>`FLIGHT ${f}  ·  ${n} PASSENGERS  ·  ${c}`,
};
const tourOf=s=>s?.tour||s?.destination?.tour;
// Stage language: Vietnam route = Vietnamese; space and World routes = English.
export const langOf=s=>tourOf(s)==='vietnam'?'vi':'en';
export const str=s=>tourOf(s)==='world'?STR.world:STR[langOf(s)];
// Control panel language (the host's side): Vietnamese for the Vietnam and World routes.
export const panelLang=s=>{const t=tourOf(s);return t==='vietnam'||t==='world'?'vi':'en'};

// Control panel (host side). Keys match data-t / data-tp attributes in index.html.
export const UI={
 en:{
  tagline:'Travel among the stars',control:'MISSION CONTROL',tour:'ROUTE',tourSpace:'✦ Space',tourVietnam:'Việt Nam',tourWorld:'🌍 World',tourHint:'Switch while boarding. The new route starts boarding at its first stop.',
  demo:'Demo',live:'TikTok LIVE',username:'TikTok LIVE username',connect:'Connect',disconnect:'Disconnect LIVE',connecting:'Connecting…',keyHint:'Enter your key in the local desktop launcher.',
  inQueue:'in the queue',flight:'flight',onBoard:'on board',pause:'Ⅱ Pause',resume:'▶ Resume',finalCall:'Final call',autoDemo:'Auto-add demo passengers',
  duration:'Boarding duration',seconds:n=>`${n} seconds`,tryIt:'TRY INTERACTIONS',add8:'＋ Add 8 passengers',passengerSel:'Passenger',
  coin:'coin',coins:'coins',g1:'Premium pass',g10:'Business',g99:'First class',g299:'Surprise event',follow:'♡ Follow',likes:'♥ Send likes',
  chatPh:'Any comment / CAFE / PASSPORT',send:'Send',broadcastAudio:'BROADCAST & AUDIO',soundOn:'♬ Enable audio',soundOff:'♬ Mute audio',broadcast:'⛶ Broadcast 9:16',
  spoken:'Spoken announcements',readNames:'Greet priority passengers by name',bilingualPA:'Bilingual airport calls: English + local language (World route)',readNamesHint:'',nameVoice:'Voice for passenger names',nameVoiceAuto:'Automatic · on-device voice first',onDevice:'on this computer',online:'online · names sent to the provider',previewName:'▶ Preview name greeting',sampleName:'Sophie',
  nameInfo:(n,local)=>n?`${n} voice(s) available. On-device voices keep names on this computer; online voices send each name to the voice provider.`:'No voice for this language in this browser: the recorded class greeting plays without the name.',voicePlayback:'Voice playback',recorded:'Recorded English · reference-style',browserVoice:'English browser voice',autoVoice:'Automatic English voice',
  voicesAvail:n=>`${n} English browser voices available`,previewAttendant:'Preview attendant',previewPA:'Preview PA',voiceSpeed:'Voice speed',voiceTone:'Voice tone',
  music:'Lounge music',ambience:'Terminal ambience',effects:'Effects volume',master:'Master volume',passports:'▣ Passenger passports',howTo:'HOW TO PLAY',
  rules1:'Entering the LIVE puts you in the queue. <b>Comment or tap ♥</b> on every flight to check in (<b>CAFE</b> to relax, <b>PASSPORT</b> for stamps). Collect your ticket, get your stamp and board the shuttle.',
  rules2:'Gifts: 1+ coins Premium · 10+ Business · 99+ First class · 299+ adds 80 seats.',rules3:'Priority follows ticket class, coins and queue order. Collect a passport stamp at every destination.',
  log:'FLIGHT LOG',footer:'SKYPORT SPACE LINES · VERSION 1.6.0<br>Demo and LIVE are separate',stageLine:'SKYPORT SPACE LINES',stageMotto:'✦ Every passenger, a new adventure',
  demoMode:'DEMO MODE',liveMode:'TIKTOK LIVE',passportTitle:'SKYPORT PASSPORTS',passportSub:'Every destination, a new memory.',exitBroadcast:'Exit broadcast view',
  phasesWorld:{boarding:'Now boarding',lastcall:'Last call',final:'Final boarding',cabin:'Inside the cabin',takeoff:'Takeoff',arrival:'Arrived'},
  phases:{boarding:'Now boarding',lastcall:'Final call',final:'Closing boarding',cabin:'Inside the cabin',takeoff:'Launching the shuttle',arrival:'Docked at destination'},
  conn:{browser:'Browser demo',ready:'Local server ready',connected:'Connected to TikTok LIVE',reconnecting:'Reconnecting to server…',starting:'Starting up'},
  log_stamp:n=>`Ticket stamped: ${n}`,log_board:n=>`${n} is on board`,log_gift:(n,c)=>`${n} sent ${c} coins`,log_takeoff:'Shuttle launching into orbit',
  log_arrival:(d,n)=>`Arrived at ${d}: ${n} passengers`,log_newflight:d=>`Now boarding for ${d}`,log_surprise:c=>`Surprise event: capacity ${c} seats`,log_lastcall:'Final call. Please proceed to your gate.',
  noStamps:'No stamps yet. Complete a flight to collect your first stamp.',trips:n=>`${n} flight${n===1?'':'s'}`,
  t_audioFail:'Audio could not start. Please try again.',t_fullscreen:'Full screen is unavailable in this browser',t_webDemo:'This site is a demo. Open MO-GAME-CO-KEY.cmd in the Windows download to connect TikTok.',
  t_disconnectFirst:'Disconnect LIVE before switching to demo',t_needServer:'TikTok requires the local server in the Windows download',t_connected:'Connected. Waiting for LIVE interactions.',t_failed:'Action failed',
  t_tour:'Route: space tour · English stage',
  a_ready:'Audio ready · terminal music, ambience and announcements',a_pack:'English voice pack ready · enable audio to begin',a_unavailable:'Recorded voice unavailable · browser voice fallback',a_other:'Audio is active in another tab',a_noSpeech:'No speech engine available',a_browser:'Browser voice',a_pa:'PA',a_att:'Attendant',
  taglineWorld:'Around the world',stageLineWorld:'SKYPORT · AROUND THE WORLD',titleWorld:'SkyPort LIVE · Around the world',t_tourWorld:'Route: world tour · 31 cities',
  title:'SkyPort LIVE · Travel among the stars',canvas:'SkyPort space game: passenger avatars, boarding and shuttle launch',
 },
 vi:{
  tagline:'Bay khắp Việt Nam',control:'ĐIỀU KHIỂN CHUYẾN BAY',tour:'HÀNH TRÌNH',tourSpace:'✦ Vũ trụ',tourVietnam:'Việt Nam',tourWorld:'🌍 Thế giới',tourHint:'Đổi trong lúc đón khách. Hành trình mới bắt đầu đón khách ở điểm đầu tiên.',
  demo:'Demo',live:'TikTok LIVE',username:'Tên TikTok đang LIVE',connect:'Kết nối',disconnect:'Ngắt LIVE',connecting:'Đang kết nối…',keyHint:'Nhập key trong cửa sổ launcher trên máy.',
  inQueue:'đang xếp hàng',flight:'chuyến',onBoard:'trên máy bay',pause:'Ⅱ Tạm dừng',resume:'▶ Tiếp tục',finalCall:'Final call',autoDemo:'Tự thêm khách demo',
  duration:'Thời gian đón khách',seconds:n=>`${n} giây`,tryIt:'THỬ TƯƠNG TÁC',add8:'＋ Thêm 8 hành khách',passengerSel:'Hành khách',
  coin:'xu',coins:'xu',g1:'Premium',g10:'Business',g99:'First class',g299:'Thêm 80 ghế',follow:'♡ Follow',likes:'♥ Thả tim',
  chatPh:'Bình luận bất kỳ / CÀ PHÊ / HỘ CHIẾU',send:'Gửi',broadcastAudio:'PHÁT SÓNG & ÂM THANH',soundOn:'♬ Bật âm thanh',soundOff:'♬ Tắt âm thanh',broadcast:'⛶ Phát sóng 9:16',
  spoken:'Đọc thông báo bằng giọng nói',readNames:'Đọc tên khách vé ưu tiên khi chào',bilingualPA:'Loa sân bay song ngữ: tiếng Anh + tiếng địa phương (hành trình Thế giới)',readNamesHint:'',nameVoice:'Giọng đọc tên khách ưu tiên',nameVoiceAuto:'Tự động · ưu tiên giọng trên máy',onDevice:'trên máy',online:'online · tên gửi cho Microsoft',previewName:'▶ Nghe thử chào tên',sampleName:'Bảo Ngọc',
  nameInfo:(n,code)=>{const l=code==='en'?'tiếng Anh':'tiếng Việt';return n?`Có ${n} giọng ${l}. Giọng "trên máy" giữ tên khách trong máy; giọng "online" gửi từng tên cho Microsoft để đọc (cần mạng).${code==='en'?' Hành trình Thế giới chào tên bằng tiếng Anh.':' Edge có thêm Hoài My / Nam Minh Online.'}`:`Trình duyệt này không có giọng ${l}: sẽ phát câu chào hạng vé thu sẵn (không có tên).`},voicePlayback:'Giọng đọc',recorded:'Giọng thu sẵn tiếng Việt',browserVoice:'Giọng tiếng Việt của trình duyệt',autoVoice:'Tự chọn giọng tiếng Việt',
  voicesAvail:(n,code)=>`${n} giọng ${code==='en'?'tiếng Anh':'tiếng Việt'} trong trình duyệt`,previewAttendant:'Nghe tiếp viên',previewPA:'Nghe loa sân bay',voiceSpeed:'Tốc độ giọng',voiceTone:'Tông giọng',
  music:'Nhạc phòng chờ',ambience:'Tiếng sảnh sân bay',effects:'Âm hiệu ứng',master:'Âm lượng tổng',passports:'▣ Sổ hộ chiếu hành khách',howTo:'CÁCH CHƠI',
  rules1:'Vào LIVE là được xếp hàng. Mỗi chuyến hãy <b>bình luận hoặc thả ♥</b> để check-in (<b>CÀ PHÊ</b> để ra nghỉ, <b>HỘ CHIẾU</b> để xem con dấu). Nhận vé, đóng dấu rồi lên máy bay.',
  rules2:'Quà: 1+ xu Premium · 10+ Business · 99+ First class · 299+ thêm 80 ghế.',rules3:'Thứ tự ưu tiên theo hạng vé, số xu và thứ tự xếp hàng. Mỗi thành phố một con dấu hộ chiếu.',
  log:'NHẬT KÝ CHUYẾN BAY',footer:'SKYPORT AIRLINES · PHIÊN BẢN 1.6.0<br>Demo và LIVE tách riêng',stageLine:'SKYPORT · BAY KHẮP VIỆT NAM',stageMotto:'✦ Mỗi hành khách, một hành trình mới',
  demoMode:'CHẾ ĐỘ DEMO',liveMode:'TIKTOK LIVE',passportTitle:'SỔ HỘ CHIẾU SKYPORT',passportSub:'Mỗi điểm đến, một kỷ niệm.',exitBroadcast:'Thoát chế độ phát sóng',
  phasesWorld:{boarding:'Now boarding',lastcall:'Last call',final:'Final boarding',cabin:'Inside the cabin',takeoff:'Takeoff',arrival:'Arrived'},
  phases:{boarding:'Boarding',lastcall:'Last call',final:'Final boarding',cabin:'Trong khoang máy bay',takeoff:'Takeoff',arrival:'Arrived · đã hạ cánh'},
  conn:{browser:'Demo trên trình duyệt',ready:'Server cục bộ sẵn sàng',connected:'Đã kết nối TikTok LIVE',reconnecting:'Đang kết nối lại server…',starting:'Đang khởi động'},
  log_stamp:n=>`Đã đóng dấu vé: ${n}`,log_board:n=>`${n} đã lên máy bay`,log_gift:(n,c)=>`${n} tặng ${c} xu`,log_takeoff:'Máy bay đang cất cánh',
  log_arrival:(d,n)=>`Đã đến ${d}: ${n} hành khách`,log_newflight:d=>`Mời lên chuyến bay đi ${d}`,log_surprise:c=>`Sự kiện bất ngờ: ${c} ghế`,log_lastcall:'Last call. Mời hành khách ra gate.',
  noStamps:'Chưa có con dấu nào. Hoàn thành một chuyến bay để nhận con dấu đầu tiên.',trips:n=>`${n} chuyến`,
  t_audioFail:'Không bật được âm thanh. Thử lại nhé.',t_fullscreen:'Trình duyệt này không hỗ trợ toàn màn hình',t_webDemo:'Trang web chỉ là bản demo. Mở MO-GAME-CO-KEY.cmd trên Windows để kết nối TikTok.',
  t_disconnectFirst:'Ngắt LIVE trước khi chuyển sang Demo',t_needServer:'Kết nối TikTok cần server cục bộ trên Windows',t_connected:'Đã kết nối. Đang chờ tương tác từ LIVE.',t_failed:'Thao tác thất bại',
  t_tour:'Hành trình: bay khắp Việt Nam · sân khấu tiếng Việt',
  a_ready:'Âm thanh sẵn sàng · nhạc, tiếng sảnh và thông báo',a_pack:'Giọng tiếng Việt sẵn sàng · bấm Bật âm thanh để bắt đầu',a_unavailable:'Không có giọng thu sẵn · dùng giọng trình duyệt',a_other:'Âm thanh đang phát ở tab khác',a_noSpeech:'Không có bộ đọc giọng nói',a_browser:'Giọng trình duyệt',a_pa:'Loa sân bay',a_att:'Tiếp viên',
  taglineWorld:'Bay khắp thế giới',stageLineWorld:'SKYPORT · BAY KHẮP THẾ GIỚI',titleWorld:'SkyPort LIVE · Bay khắp thế giới',t_tourWorld:'Hành trình: bay khắp thế giới · 31 thành phố · sân khấu tiếng Anh, loa song ngữ',
  title:'SkyPort LIVE · Bay khắp Việt Nam',canvas:'Game SkyPort bay khắp Việt Nam: avatar hành khách, lên máy bay và cất cánh',
 },
};
