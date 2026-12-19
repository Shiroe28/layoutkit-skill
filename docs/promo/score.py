"""Original 96 bpm score and sync cues for Layoutkit. Requires NumPy."""
import numpy as np
import wave
rate = 48000
track = np.zeros((rate*40, 2))
rng = np.random.default_rng(33)
beat = .625
tau = np.pi*2


def hit(start, length, hz, volume, kind='key', pan=0):
    i = round(start*rate)
    m = min(round(rate*length), len(track)-i)
    t = np.arange(m)/rate
    env = (1-np.exp(-t*230))*np.clip((length-t)*10, 0, 1)
    phase = hz*t*tau
    if kind == 'key':
        note = (np.sin(phase+.9*np.exp(-t*7)*np.sin(phase*2))
                + .24*np.sin(phase*1.003)+.12*np.sin(phase*3.01)*np.exp(-t*6))*np.exp(-t*2.1)
    if kind == 'pluck':
        note = (np.sin(phase+.6*np.sin(phase*3.002)*np.exp(-t*18))
                +.42*np.sin(phase*2.004))*np.exp(-t*6)
    if kind == 'bass':
        note = (np.sin(phase)+.32*np.sin(phase*2)+.09*np.sin(phase*3))*np.exp(-t*2.2)
    if kind == 'kick':
        note = np.sin(tau*(49*t+2.4*(1-np.exp(-t*43))))*np.exp(-t*11)
    if kind in ('hat','snap'):
        noise = rng.normal(size=m)
        note = np.diff(noise,prepend=0)*np.exp(-t*65)*.34
        if kind == 'snap':
            note += (.6*np.sin(phase)+.27*np.sin(phase*1.63))*np.exp(-t*50)
    track[i:i+m] += (volume*env*note)[:,None]*np.array([1-pan,1+pan])


def pitch(n):
    return 440*2**((n-69)/12)


changes = [(38,[53,57,60,64]), (43,[53,57,59,64]), (36,[52,55,59,62]), (33,[52,55,60,64])]
for bar in range(16):
    bass, notes = changes[bar%4 if bar < 14 else 2]
    at = bar*4*beat
    for j, key in enumerate(notes):
        hit(at+j*.025, 2.45, pitch(key), .081, pan=(j-1.5)*.22)
    hit(at, 1.2, pitch(bass), .19,'bass')
    if bar == 15:
        hit(at+.07,2.36,pitch(76),.085)
        break
    for pos, k in [(0,0),(1.5,7),(2.75,12)]:
        if pos:
            hit(at+beat*pos,.6,pitch(bass+k),.12,'bass')
        if bar not in (0,8,13):
            hit(at+pos*beat,.35,0,.22 if not pos else .145,'kick')
    for j in range(8):
        hit(at+beat*(j*.5+.035*(j%2)),.12,0,.038 if j%2 else .017,'hat',.25*(-1)**j)
    for j in [1,3]:
        hit(at+j*beat,.18,355,.13,'snap',-.13)
    melody = [(0,3),(.75,1),(1.5,2),(3,0),(3.5,1)] if bar%2==0 else [(.5,0),(1,2),(2.5,3)]
    for j, k in melody:
        tm = at+beat*j
        hz = pitch(notes[k]+12)
        hit(tm,.84,hz,.092,'pluck',.25)
        hit(tm+beat*.75,.72,hz,.026,'pluck',-.5)

for at in (8.75,11.45,11.61,16.875,17.5):
    hit(at,.13,920,.17,'snap')
for j in range(13):
    hit(12.5+j*.079,.09,rng.uniform(420,660),.09,'snap',rng.uniform(-.2,.2))
for at in (5,10,15,20,25,32.5):
    hit(at,.4,1046.5,.074,'pluck',-.3)
    hit(at+.09,.55,1318.5,.057,'pluck',.3)
track = np.tanh(track*1.5)
track *= .86/np.max(abs(track))
with wave.open('public/score.wav','wb') as f:
    f.setparams((2,2,rate,0,'NONE','NONE'))
    f.writeframes((track*32767).astype('<i2').tobytes())
