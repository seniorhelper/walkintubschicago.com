/* Winter hot-water check: mixing math only, no data leaves the page. */
(function(){
  var f=document.getElementById('hw-form'),out=document.getElementById('hw-out');
  if(!f||!out) return;
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var fill=parseFloat(f.elements['hw-fill'].value),tank=parseFloat(f.elements['hw-tank'].value);
    var tin=parseFloat(f.elements['hw-in'].value),tset=parseFloat(f.elements['hw-set'].value),bath=102;
    out.innerHTML='';
    var p=document.createElement('p');
    if(!(fill>0&&fill<200)){p.textContent='Please enter the tub fill in gallons (from the model spec sheet), for example 50.';out.appendChild(p);out.focus();return;}
    if(!(tank>0)){p.textContent='Please choose your water heater tank size.';out.appendChild(p);out.focus();return;}
    var frac=(bath-tin)/(tset-tin); if(frac>1) frac=1;
    var hot=fill*frac, usable=tank*0.7;
    var h=document.createElement('h3'); h.textContent='Your estimate'; out.appendChild(h);
    var ul=document.createElement('ul');
    [['Hot water needed for one fill','about '+Math.round(hot)+' gallons'],['Share of the fill that must be hot','about '+Math.round(frac*100)+' percent'],['Hot water a '+tank+'-gallon tank may deliver before it cools','about '+Math.round(usable)+' gallons (rough planning figure)']].forEach(function(r){var li=document.createElement('li');var b=document.createElement('strong');b.textContent=r[0]+': ';li.appendChild(b);li.appendChild(document.createTextNode(r[1]));ul.appendChild(li);});
    out.appendChild(ul);
    var v=document.createElement('p');
    if(hot<=usable*0.85) v.textContent='Likely enough for a warm fill, as long as nobody runs the dishwasher or a shower at the same time.';
    else if(hot<=usable) v.textContent='Borderline. The last part of the fill may run cool on the coldest days. Ask about raising the stored temperature with an anti-scald mixing valve, or an in-line heater to hold the bath warm.';
    else v.textContent='Likely short in deep winter. Ask about a larger tank, a high-recovery or tankless heater, or a tub model with a smaller fill. We check this during your quote.';
    out.appendChild(v);
    var n=document.createElement('p'); n.innerHTML='This is a rough guide, not a sizing. Bring your heater label photo to your quote: call <a href="tel:18887792284">1-888-779-2284</a>.'; out.appendChild(n);
    out.focus();
  });
})();
