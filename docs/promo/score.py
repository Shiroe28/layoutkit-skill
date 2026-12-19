"""Original 96 bpm score and sync cues for Layoutkit. Requires NumPy."""
import numpy as np
import wave
rate = 48000
track = np.zeros((int(rate*42.5), 2))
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
for bar in range(17):
    bass, notes = changes[bar%4 if bar < 15 else 2]
    at = bar*4*beat
    for j, key in enumerate(notes):
        hit(at+j*.025, 2.45, pitch(key), .081, pan=(j-1.5)*.22)
    hit(at, 1.2, pitch(bass), .19,'bass')
    if bar == 16:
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

for at in (11.25,13.96,14.125,19.375,20):
    hit(at,.13,920,.17,'snap')
for j in range(13):
    hit(15+j*.079,.09,rng.uniform(420,660),.09,'snap',rng.uniform(-.2,.2))
for at in (5,7.5,12.5,17.5,22.5,27.5,35):
    hit(at,.4,1046.5,.074,'pluck',-.3)
    hit(at+.09,.55,1318.5,.057,'pluck',.3)

# Directional sweeps with a pitched air layer. Switch direction on the return.
def sweep(at, duration, amplitude, direction=1):
    n = round(rate*duration)
    u = np.linspace(0, 1, n)
    air = rng.standard_normal(n)
    band = np.convolve(air, np.ones(12)/12, 'same') - np.convolve(air, np.ones(64)/64, 'same')
    phase = tau*duration*(68*u + 45*u*u + 100*u**4)
    pulse = (band + .11*np.sin(phase))*np.sin(np.pi*u)**2
    stereo = np.array([1.45-.9*u, .55+.9*u]).T
    start = round(at*rate)
    track[start:start+n] += amplitude*(pulse[:, None]*stereo)[::direction]


def thump(at, amp):
    hit(at, .58, 0, amp, 'kick')
    hit(at, .87, 49, amp*.68, 'bass')
    for i in range(6):
        hit(at+.038*i, .17, rng.uniform(360,1500), amp*.41, 'snap', rng.uniform(-.72,.72))


# Leave room in the music for the object break-up and the wordmark.
track[rate:3*rate] *= (1-.71*np.sin(np.linspace(0,np.pi,2*rate))**2)[:,None]
sweep(.92, .72, .31)
thump(1.48, .41)
for i in range(22):
    hit(1.55+rng.uniform(0,.79), .24, rng.uniform(600,1790), .052, 'snap', rng.uniform(-.92,.92))
sweep(2.08, .99, .43, -1)
thump(2.89, .30)
for j in range(5):
    hit(2.84+.067*j, .7, pitch(64+[0,3,7,10,15][j]), .085, 'pluck', j*.22-.48)
for j in range(6):
    hit(5+.095*j, .16, 380+75*j, .133, 'snap', (j%3-1)*.55)
for j, cut in enumerate([5,7.5,12.5,17.5,20,22.5,27.5,35]):
    sweep(cut-.34, .57, .21 if j!=7 else .35, (-1)**j)
for j in range(3):
    hit(28.2+.38*j,.53,pitch(60+4*j),.12,'pluck',j*.3-.3)
sweep(35.27, 1.38, .31, -1)
thump(36.61, .29)
for j in range(3):
    hit(37.1+j*.52, .38, pitch(67+2*j), .089,'pluck')
track = np.tanh(track*1.5)
track *= .86/np.max(abs(track))
with wave.open('public/score.wav','wb') as f:
    f.setparams((2,2,rate,0,'NONE','NONE'))
    f.writeframes((track*32767).astype('<i2').tobytes())
