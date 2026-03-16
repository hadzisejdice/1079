// sim/ui/mystic_onebox.js
(function(){
  'use strict';

  const $ = (id)=> document.getElementById(id);
  const toNum = (v,d=0)=>{ const n=parseFloat(String(v).replace(',','.')); return Number.isFinite(n)?n:d; };

  const DEFAULTS = {
    battlesPerPoint: 120,
    sparsity: 0.04,
    fiMin: 0.35, fiMax: 0.65,
    fcMin: 0.10, fcMax: 0.30,
    seed: 1337
  };

  function readSide(prefix){
    const g=(t,k)=> toNum($(`mt_${prefix}_${t}_${k}`)?.value, 100);
    return {
      stats:{
        attack:    { inf:g('inf','atk'), cav:g('cav','atk'), arc:g('arc','atk') },
        defense:   { inf:g('inf','def'), cav:g('cav','def'), arc:g('arc','def') },
        lethality: { inf:g('inf','let'), cav:g('cav','let'), arc:g('arc','let') },
        health:    { inf:g('inf','hp'),  cav:g('cav','hp'),  arc:g('arc','hp') }
      }
    };
  }

  function render(best, totals, trial){
    const fi=best.fractions.fi, fc=best.fractions.fc, fa=best.fractions.fa;
    const pI=(fi*100).toFixed(1), pC=(fc*100).toFixed(1), pA=(fa*100).toFixed(1);
    function alloc(total){ const i=Math.round(fi*total), c=Math.round(fc*total), a=Math.max(0,total-i-c); return {i,c,a}; }
    const A=alloc(totals.attacker), D=alloc(totals.defender);

    $('mt_bestline').textContent =
      `Best composition ≈ ${pI}/${pC}/${pA} (Inf/Cav/Arc) · Win ≈ ${best.winChance}% · ${trial}`;
    const tbl=document.createElement('table');
    tbl.innerHTML = `
      <thead><tr><th>Troop Type</th><th>Share (%)</th><th>Attacker (troops)</th><th>Defender (troops)</th></tr></thead>
      <tbody>
        <tr><td>Infantry</td><td>${pI}</td><td>${A.i.toLocaleString()}</td><td>${D.i.toLocaleString()}</td></tr>
        <tr><td>Cavalry</td><td>${pC}</td><td>${A.c.toLocaleString()}</td><td>${D.c.toLocaleString()}</td></tr>
        <tr><td>Archers</td><td>${pA}</td><td>${A.a.toLocaleString()}</td><td>${D.a.toLocaleString()}</td></tr>
      </tbody>`;
    const wrap=$('mt_tablewrap'); wrap.innerHTML=''; wrap.appendChild(tbl);
  }

  async function run(){
    const status=$('mt_status'); status.textContent='Running…'; status.style.color='#9aa4b2';
    const trial=$('mt_trial')?.value||'Crystal Cave';

    const totals={
      attacker: Math.max(0,toNum($('mt_atk_total')?.value,0)),
      defender: Math.max(0,toNum($('mt_def_total')?.value,0))
    };

    const atkTier = $('mt_atk_tier')?.value || 'T10';
    const defTier = $('mt_def_tier')?.value || 'T10';

    const attacker={ totalTroops:totals.attacker, tier: atkTier, stats: readSide('atk').stats };
    const defender={ totalTroops:totals.defender, tier: defTier, stats: readSide('def').stats };

    try{
      const out = await window.KingSim.scanMysticTrial({
        attackerBase: attacker,
        defenderBase: defender,
        trialName: trial,
        battlesPerPoint: DEFAULTS.battlesPerPoint,
        sparsity: DEFAULTS.sparsity,
        fiMin: DEFAULTS.fiMin, fiMax: DEFAULTS.fiMax,
        fcMin: DEFAULTS.fcMin, fcMax: DEFAULTS.fcMax,
        seed: DEFAULTS.seed
      });
      render(out.best, totals, trial);
      status.textContent='Done'; status.style.color='#10b981';
    }catch(e){
      console.error('[Mystic] failed', e);
      status.textContent='Error: ' + (e?.message||e); status.style.color='#ef4444';
    }
  }

  function boot(){ $('mt_run')?.addEventListener('click', run); }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();