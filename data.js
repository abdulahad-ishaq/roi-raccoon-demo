// Fictional sample records. Replace with your company's export or API.
const PLACES={us:["United States",-98,39],gb:["United Kingdom",-2,54],sg:["Singapore",104,1],my:["Malaysia",102,4],cn:["China",104,35],vg:["British Virgin Islands",-64,18],in:["India",79,22],au:["Australia",134,-25],ru:["Russia",60,58],id:["Indonesia",115,-4],lc:["Saint Lucia",-61,14],bd:["Bangladesh",90,24],nz:["New Zealand",174,-41],ae:["UAE",54,24],ng:["Nigeria",8,9],ca:["Canada",-106,56],de:["Germany",10,51],nl:["Netherlands",5,52],ch:["Switzerland",8,47],ee:["Estonia",26,59],cy:["Cyprus",33,35],it:["Italy",12,43],mt:["Malta",14,36],pa:["Panama",-80,9],bz:["Belize",-88,17],th:["Thailand",101,15],hk:["Hong Kong",114,22],mu:["Mauritius",57,-20],vu:["Vanuatu",167,-16],sc:["Seychelles",55,-5]};
const FIRST=[["Northwind Metrics","ru",1],["cobaltmarkets","lc",1],["Lumen Grid AI","id",0],["Harborcart.example","bd",1],["SLATE PEAK","us",1],["OrbitBots","gb",1],["VANTELLA PTY LTD","au",1],["Kivora Limited","us",2],["Quillora","nz",2]];
const WORDS=["Amber","Birch","Cinder","Delta","Ember","Fjord","Garnet","Harbor","Indigo","Juniper","Kestrel","Larch"],ENDS=["Capital","Yield","Markets","Trade","Vault","Labs"];
const codes=Object.keys(PLACES);
const spread=[...Array(14).fill("us"),...Array(5).fill("gb"),..."sg sg sg sg my my my cn cn cn vg vg vg in in in".split(" "),...codes,...codes];
const COMPANIES=Array.from({length:81},(_,i)=>{
  const [name,cc,signals]=FIRST[i]||[WORDS[i%12]+" "+ENDS[Math.floor(i/12)%6],spread[(i-9)%spread.length],1];
  const collapsed=i>=72, moderate=i>=65&&i<72&&i!==72;
  const s=moderate?0:signals, age=moderate?35:75;
  return {id:i,name,cc,signals:s,age,score:Math.min(100,10+18*s+age),collapsed,
    pay:i<9?["nv","nv","yes","nv","yes","yes","yes","nv","yes"][i]:i<45?"yes":i<54?"no":i<72?"nv":"no",
    owner:[3,6,8].includes(i)?"Hidden Owner":"Sample Owner "+(i+1),cats:[8,8,8,4,7,6,8,8,8][i]||8,
    date:"2026-12-"+String(Math.max(1,14-i)).padStart(2,"0")};
});
