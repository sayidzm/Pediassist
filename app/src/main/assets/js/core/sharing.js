var PediAsistSharing = (function(){
 var warning='Bilgilendirme amaçlıdır. Klinik değerlendirme ve kurum protokolü ile doğrulayın.';
 function share(title, body){
  var preview=title+'\n\n'+body+'\n\n'+warning;
  if(!confirm('Paylaşım önizlemesi:\n\n'+preview+'\n\nHasta kimliği içeren bilgi eklemediğinizi ve sonucu klinik olarak doğruladığınızı onaylıyor musunuz?'))return;
  var mode=prompt('1: Metin olarak paylaş\n2: PDF oluştur ve paylaş\nİptal için boş bırakın','1');if(!mode)return;
  if(window.AndroidShare){ if(mode==='2') AndroidShare.sharePdf(title,preview); else AndroidShare.shareText(title,preview); }
  else if(navigator.share) navigator.share({title:title,text:preview}).catch(function(){}); else { navigator.clipboard&&navigator.clipboard.writeText(preview); showToast('Paylaşım metni panoya kopyalandı.'); }
 }
 return {share:share};
}());
function sharePediAsistContent(title,body){PediAsistSharing.share(title,body);}
