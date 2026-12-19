"""Generate the original 50-second stereo score. Run with Python and NumPy."""
import wave
import numpy as np

RATE = 48000
BEAT = 60 / 144  # Ten video frames per beat at 24 fps.
SIZE = 50 * RATE
TAU = np.pi * 2
rng = np.random.default_rng(3663)
music = np.zeros((SIZE, 2))
drums = np.zeros_like(music)
sub = np.zeros_like(music)
fx = np.zeros_like(music)
duck = np.ones(SIZE)


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def sine(phase):
    return np.sin(TAU * phase)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def gate(t, attack, release):
    return (1 - np.exp(-t / attack)) * np.minimum(1, (t[-1] - t) / release)**1.6


def add(bus, when, signal, gain, pan=0):
    start = round(when * RATE)
    n = min(len(signal), SIZE - start)
    if n > 0:
        bus[start:start+n] += signal[:n, None] * gain * np.sqrt([1-pan, 1+pan])


def noise(t, lo, hi):
    # Band-limit the noise before shaping transients, to avoid harsh highs.
    freqs = np.fft.rfftfreq(len(t), 1/RATE)
    shape = np.exp(-(freqs/hi)**4) * (1 - np.exp(-(freqs/lo)**4))
    body = np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t))) * shape, n=len(t))
    return body / np.std(body)


def kick(when, gain=1):
    t = time(.44)
    phase = 52*t + 2.25*(1-np.exp(-t*73)) + .29*(1-np.exp(-t*350))
    body = np.tanh(1.65*sine(phase)) * np.exp(-t*9.5)
    tap = noise(t, 720, 3400)*np.exp(-t*290)
    add(drums, when, (.76*body+.14*tap)*gate(t, .0006, .1), gain)
    start = round(when*RATE)
    duck[start:start+len(t)] *= 1 - .64*gain*np.exp(-t*12)*np.minimum(1, t/.003)


def clap(when, gain):
    t = time(.28)
    n = noise(t, 930, 5800)
    env = sum(np.where(t>s, np.exp(-(t-s)*160), 0) for s in [0, .008, .018, .026])
    add(drums, when, n*env + .57*noise(t, 510, 4900)*np.exp(-t*21), gain*.108, -.21)
    add(drums, when+.006, noise(t, 850, 6400)*env, gain*.083, .49)
    add(drums, when, sine(t*186+.31*(1-np.exp(-t*95)))*np.exp(-t*31), gain*.27)


def hat(when, gain, length=.047, pan=.28):
    t = time(length*3.6)
    s = noise(t, 5500, 12600) + .2*sine(t*7331) + .18*sine(t*5041)
    add(drums, when, s*np.exp(-t/length)*gate(t,.001,.04), gain*.041, pan)


def bass(at, note, beats, gain):
    t = time(beats*BEAT)
    p = hz(note)*t + .08*(1-np.exp(-80*t))
    tone = sine(p) + .33*sine(2*p) + .21*sine(3*p) + .15*sine(4*p)*np.exp(-10*t)
    add(sub, at*BEAT, np.tanh(tone*1.35)*gate(t,.007,.066), gain*.38)


def keys(at, note, beats, gain, pan):
    # Electric piano body, struck tine and subtle stereo tremolo.
    t = time(beats*BEAT)
    p = t * hz(note)
    mallet = .19*sine(p*3.008)*np.exp(-t*13)
    body = sine(p+mallet) + .34*sine(2*p+.06*sine(p))*np.exp(-3*t)
    tine = .19*sine(4.011*p)*np.exp(-t*6) + .075*sine(6.987*p)*np.exp(-t*15)
    amp = (.93+.07*sine(t*4.6+pan))*gate(t,.003,.16)*np.exp(-1.6*t)
    add(music, at*BEAT, (body+tine)*amp, gain*.127, pan)


def strings(at, note, beats, gain):
    t = time(BEAT*beats)
    env = gate(t,.22,.49)
    for detune, pan in [(-.004,-.87),(.003,.87)]:
        p = hz(note)*(1+detune)*t + .025*sine(t*4.1) + rng.uniform()
        tone = sum(sine(k*p)*k**-1.47 for k in range(1, 9))
        add(music, at*BEAT, tone*env, gain*.032, pan)


def hook(at, note, beats, gain, pan=0):
    # A short, wide synth melody with a soft pitch scoop.
    t = time(beats*BEAT)
    env = gate(t,.013,.104)*(.48+.52*np.exp(-t*6))
    for detune, side in [(.002,.59),(-.002,-.59)]:
        phase = t*hz(note)*(1+detune) - .14*(1-np.exp(-t*45)) + .02*sine(t*5)
        tone = sine(phase)+.25*sine(phase*2)+.16*sine(phase*3)*np.exp(-5*t)
        add(music, at*BEAT, tone*env, .103*gain, side+pan)


def sweep(end, seconds, gain, up=True):
    t = time(seconds)
    u = t/seconds
    amp = (u**2.4)*gate(t,.01,.034)
    air = noise(t, 180, 1300)*(1-u)+noise(t, 800, 5600)*u*.42
    breath = noise(t, 50, 420)
    for direction in [-1,1]:
        s = (air+.38*breath+.24*noise(t, 1500, 6500))*amp*(1+direction*(u-.72))
        add(fx, end-seconds if up else end, s if up else s[::-1], gain*.13, direction)


def impact(when, strength):
    t = time(1.68)
    phase = 41.2*t+3.5*(1-np.exp(-t*22))
    hit = sine(phase)*np.exp(-t*3.2) + .28*noise(t,60,330)*np.exp(-t*6.5)
    add(fx, when, hit*gate(t,.002,.2), strength*.55)
    sweep(when,.81,strength*.89,False)


def click(when, loudness, pan):
    t = time(.07)
    pitch = rng.uniform(290, 490)
    sound = noise(t, 450, 4200)*np.exp(-t*205)
    sound += (.55*sine(t*pitch)+.35*sine(2.73*t*pitch))*np.exp(-t*104)
    add(fx, when, sound*gate(t,.00065,.012), loudness*.122, pan)

# Dmaj9, Amaj9, F#m9 and E6/9. Leave the fly-through clear for the logo motif.
changes = [(38,[54,57,61,64]), (33,[52,56,59,61]),
           (30,[52,56,57,61]), (40,[52,56,59,66])]
# Three extra bars for the app showcase. Resume the original progression at the chart.
for measure in range(30):
    at = measure*4
    bar = measure if measure < 22 else measure-3
    root, chord = changes[(bar+1)%4]
    if bar == 26:
        root, chord = 33, [52,57,59,61,64]
    full = 5 <= bar < 13 or 16 <= bar < 22 or 24 <= bar < 26
    for j, note in enumerate(chord):
        strings(at, note, 5.1, 1.03 if full else 1.23)
        keys(at+j*.027, note, 3.8, .61 if full else .86, -.61+j*.32)
        if full:
            keys(at+1.51+j*.017, note, 1.3,.49, .49-j*.27)
            keys(at+3.27-j*.011, note, .72,.41, -.48+j*.28)
    if full:
        for offset, interval, length in [(0,0,1.23),(1.5,0,.69),(2.48,12,.42),(3.22,0,.68)]:
            bass(at+offset,root+interval,length,1)
        for offset in ([0,1.5,2.75] if bar%2==0 else [0,1.75,2.5,3.5]):
            kick((at+offset)*BEAT,.97 if not offset else .78)
        for offset in (1,3):
            clap((at+offset)*BEAT+.009, .98)
        for j in range(8):
            hat((at+.5*j)*BEAT, .48 if j%2==0 else .96, .022 if j%4!=3 else .078)
            if j%3==1:
                hat((at+.5*j+.28)*BEAT,.36,.017,-.58)
    else:
        bass(at,root,3.6,.76)
        if bar in (3,4,13,14,15,23):
            kick(at*BEAT,.74)
            clap((at+2)*BEAT,.59)
            for j in (1,3,5,7):
                hat((at+j*.5)*BEAT,.46,.059,-.39)

# A recognisable four-note phrase, with space between answers.
for at in [7,20,36,64,80,106]:
    for offset, note, length in [(0,76,.83),(.75,73,.68),(1.5,69,.95),(2.5,71,1.27)]:
        hook(at+offset,note,length,.86 if at!=80 else .56)
for at in [24,40,68,110]:
    for offset,note in [(0,73),(1,69),(1.75,66),(3,64),(3.75,69),(4.5,68),(6,66)]:
        keys(at+offset,note,1.65,1.17,.3*sine(offset*.14))

# Resolve the opening phrase on A as the download address holds.
for offset, note, beats in [(0,76,.86), (.63,73,.84), (1.22,69,2.72)]:
    hook(116+offset,note,beats,.94)
    keys(116+offset,note+12,1.46,.36,-.3)

sweep(1.48,1.12,.85)
impact(1.48,1.09)
for i in range(17):
    click(1.51+rng.uniform(0,.72), rng.uniform(.23,.91),rng.uniform(-.88,.88))
sweep(2.86,.73,1.03)
impact(2.90,.7)
for n in [20,28,52,64,76,88,102]:
    sweep(n*BEAT,.63,.84 if n in (20,64,90) else .49)
    sweep(n*BEAT,.33,.38,False)
for n in [20,64]:
    impact(n*BEAT,.61)
for n in range(6):
    click(8.46+n/12,.55,(n%3-1)*.6)
for frame in (298,435,439,565):
    click(frame/24,1.41,0)
    click(frame/24+.041,.67,.18)
for frame in [*range(130,154,3),*range(460,482,2)]:
    click(frame/24+rng.uniform(-.009,.009),rng.uniform(.32,.65),rng.uniform(-.3,.3))
for i in range(3):
    keys((895+i*9)/10, [61,64,69][i],1.28,.86,-.3+i*.3)
sweep(44.11,1.28,.91)
impact(44.11,.89)
for i in range(3):
    click((1070+13*i)/24,.88,0)

# Stereo dotted-eighth echo and a diffuse room tail, on melodic instruments only.
room = np.zeros_like(music)
for seconds, gain in [(BEAT*.75,.18),(BEAT*1.5,.095),(BEAT*2.25,.049)]:
    shift = round(seconds*RATE)
    room[shift:] += gain*music[:-shift,::-1]
t = time(1.72)
for side in range(2):
    ir = noise(t,300,5200)*np.exp(-4.4*t)*gate(t,.055,.08)
    ir /= np.sqrt(np.sum(ir**2))
    fft_size = SIZE+len(t)-1
    wet = np.fft.irfft(np.fft.rfft(music[:,side],fft_size)*np.fft.rfft(ir,fft_size),fft_size)
    room[:,side] += wet[:SIZE]*.22

track = (music+room)*duck[:,None]+sub*duck[:,None]**1.48+drums+fx
track *= np.interp(np.arange(SIZE)/RATE,[0,.015,48.8,49.55,49.98],[0,1,1,.63,0])[:,None]
# Leave headroom for AAC encoding and pull back under the two prompt scenes.
level = np.interp(np.arange(SIZE)/RATE, [0, 3, 5, 7.6, 8.33, 21.6, 22, 26, 26.66, 42.1, 42.5, 44, 46.6, 50],
                  [.83, .99, .73, .77, 1, .98, .75, .78, 1, .96, .68, .93, 1, .86])
track = np.tanh(track*.91) * level[:,None]
track *= .76/np.max(np.abs(track))
with wave.open('public/score.wav','wb') as out:
    out.setparams((2,2,RATE,0,'NONE','NONE'))
    out.writeframes((track*32767).astype('<i2').tobytes())
