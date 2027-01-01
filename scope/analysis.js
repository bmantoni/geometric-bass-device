// Analysis of a complete interval. Never feed these buffers back into DSP.
// Band edges are prewarped for a bilinear bandpass. A backward pass removes
// delay. Both inputs use the same zero padding and the same coefficients.
function scopeBand(input,n,hz,low,high) {
    const l=Math.tan(Math.PI*low/hz), h=Math.tan(Math.PI*high/hz);
    const k=1/(1+h-l+l*h);
    const b=(h-l)*k, a1=2*(l*h-1)*k, a2=(1-h+l+l*h)*k;
    const size=n+Math.ceil(.12*hz), out=new Float64Array(size);
    for (let pass=0;pass<2;pass++) {
        let u=0,v=0;
        for (let j=0;j<size;j++) {
            const i=pass?size-1-j:j;
            const x=pass?out[i]:(i<n?input[i]:0);
            const y=b*x+u;
            u=v-a1*y;
            v=-b*x-a2*y;
            out[i]=y;
        }
    }
    return out;
}

// 2 marks insufficient signal. All real scores lie in [-1, 1].
function scopeScores(x,y,n,hz,windowMs) {
    const clampScore=t=>Math.max(-1,Math.min(1,t));
    let xx=0, yy=0, xy=0, lo=0, hi=0;
    const half=hz*windowMs/2000;
    const cells=[];
    for (let j=0;j<60;j++) {
        const center=(j+.5)*n/60;
        const left=Math.max(0,Math.round(center-half)), right=Math.min(n,Math.round(center+half));
        // Sliding sums for overlapping rectangular windows.
        while (hi<right) {
            const a=x[hi], b=y[hi++];
            xx+=a*a; yy+=b*b; xy+=a*b;
        }
        while (lo<left) {
            const a=x[lo], b=y[lo++];
            xx-=a*a; yy-=b*b; xy-=a*b;
        }
        cells.push(Math.min(xx,yy)<(right-left)*1e-6?2:clampScore(2*xy/(xx+yy)));
    }
    xx=0; yy=0; xy=0;
    for (let i=0;i<n;i++) {
        xx+=x[i]*x[i]; yy+=y[i]*y[i]; xy+=x[i]*y[i];
    }
    if (Math.min(xx,yy)<n*1e-6) return [2,2,...cells];
    return [clampScore(xy/Math.sqrt(xx*yy)),clampScore(2*xy/(xx+yy)),...cells];
}
function scopeMetrics(bass,kick,length,hz) {
    const values=scopeScores(bass,kick,length,hz,20);
    for (const [low,high,ms] of [[20,60,80],[60,120,48],[120,250,24]]) {
        const x=scopeBand(bass,length,hz,low,high);
        const y=scopeBand(kick,length,hz,low,high);
        values.push(...scopeScores(x,y,length,hz,ms));
    }
    return values;
}
