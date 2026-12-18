import { useState } from 'react'
import { Area, Field, Guide, ImageField, NumberField, Section, Text, Workspace } from '../components/Workspace'
import type { MediaKit } from '../types'

const initial: MediaKit = { photo: '', name: '', handle: '', bio: '', niches: '', followers: 0, reach: 0, views: 0, engagement: 0, ages: '', locations: '', gender: '', brands: '', theme: 'light' }
const split = (value: string) => value.split(/[,\n]/).map(item => item.trim()).filter(Boolean)

export default function MediaKitPage() {
  const [kit, setKit] = useState(initial)
  const update = <K extends keyof MediaKit>(key: K, value: MediaKit[K]) => setKit(current => ({ ...current, [key]: value }))
  const demographics = [['Age brackets', kit.ages], ['Top cities / countries', kit.locations], ['Gender split', kit.gender]].filter(([, value]) => value.trim())
  return <>
    <Workspace title="One-Page Media Kit Builder" description="Give brands a quick, professional snapshot of who you are and who you reach." filename="creator-media-kit" png singlePage editor={<>
      <Section title="Creator profile">
        <ImageField label="Upload profile photo" value={kit.photo} set={value => update('photo', value)} />
        <div className="field-grid"><Text label="Creator name" value={kit.name} set={value => update('name', value)} /><Text label="Handle" placeholder="@yourhandle" value={kit.handle} set={value => update('handle', value)} /></div>
        <Area label="Bio" placeholder="Describe what you make and who it’s for." value={kit.bio} set={value => update('bio', value)} max={360} />
        <Text label="Niche tags (comma-separated)" value={kit.niches} set={value => update('niches', value)} />
        <Field label="Color theme"><select value={kit.theme} onChange={event => update('theme', event.target.value === 'dark' ? 'dark' : 'light')}><option value="light">Minimal Light</option><option value="dark">Editorial Dark</option></select></Field>
      </Section>
      <Section title="Key stats"><div className="field-grid">
        <NumberField label="Followers" max={1000000000} value={kit.followers} set={value => update('followers', value)} />
        <NumberField label="Monthly reach" max={1000000000} value={kit.reach} set={value => update('reach', value)} />
        <NumberField label="Average views" max={1000000000} value={kit.views} set={value => update('views', value)} />
        <NumberField label="Engagement rate (%)" step={0.01} value={kit.engagement} set={value => update('engagement', value)} />
      </div></Section>
      <Section title="Audience demographics">
        <Text label="Age bracket percentages" placeholder="18–24: 40%, 25–34: 60%" max={180} value={kit.ages} set={value => update('ages', value)} />
        <Text label="Top cities / countries" placeholder="Mumbai, Delhi, United Kingdom" max={180} value={kit.locations} set={value => update('locations', value)} />
        <Text label="Gender split" placeholder="Women: 60%, Men: 35%, Other: 5%" max={180} value={kit.gender} set={value => update('gender', value)} />
      </Section>
      <Section title="Past brand collaborations"><Area label="Brand names (one per line or comma-separated)" value={kit.brands} set={value => update('brands', value)} max={240} /></Section>
    </>}>
      <article className={`kit-doc ${kit.theme === 'dark' ? 'kit-dark' : ''}`}>
        <div className="doc-heading"><div><p className="doc-kicker">CREATOR MEDIA KIT</p><h2>{kit.name || 'Your name'}</h2><p>{kit.handle || '@yourhandle'}</p></div>{kit.photo && <img className="profile-photo" src={kit.photo} alt="Creator profile" />}</div>
        {kit.bio && <p className="kit-bio">{kit.bio}</p>}
        {split(kit.niches).length > 0 && <div className="doc-tags">{split(kit.niches).map((tag, index) => <span key={index}>{tag}</span>)}</div>}
        <div className="doc-stats">{[[kit.followers.toLocaleString('en'), 'Followers'], [kit.reach.toLocaleString('en'), 'Monthly reach'], [kit.views.toLocaleString('en'), 'Average views'], [`${kit.engagement}%`, 'Engagement']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
        {demographics.length > 0 && <section className="kit-section"><h3>Audience demographics</h3><dl>{demographics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>}
        {split(kit.brands).length > 0 && <section className="kit-section"><h3>Past brand collaborations</h3><div className="doc-tags">{split(kit.brands).map((brand, index) => <span key={index}>{brand}</span>)}</div></section>}
      </article>
    </Workspace>
    <Guide title="Make your media kit work harder" entries={[
      { question: 'What should be on a one-page media kit?', answer: 'Include a concise bio, your niche, audience size and engagement, audience demographics, and relevant collaborations. Put the stats that matter most to the campaign near the top and keep the page easy to skim.' },
      { question: 'Which numbers should I use?', answer: 'Use recent native platform analytics and note the reporting window in your bio if useful. Reach describes unique accounts, while views can include repeats. For engagement, tell brands whether you divided interactions by reach, followers, or views when asked.' },
      { question: 'How should I present demographics and brand names?', answer: 'Use platform-reported percentages, disclose the audience and period measured, and avoid estimating missing categories. List collaborations you may publicly disclose. Use PDF for proposals and PNG for quick sharing.' },
    ]} />
  </>
}
