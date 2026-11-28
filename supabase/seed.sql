insert into projects (slug, title, category, location, year, area, summary, cover_url, images, featured, sort) values
('aurum-business-park', 'Aurum Business Park', 'Commercial', 'Hyderabad', '2025', '1,20,000 sq.ft', 'A five-level glass and stone office campus, lit like a lantern after dusk.', '/images/night-commercial.webp', array['/images/night-commercial.webp','/images/og-image.jpg']::text[], true, 1),
('the-meridian-villa', 'The Meridian Villa', 'Residential', 'Hyderabad', '2024', '4,200 sq.ft', 'A layered modern elevation in stone, slate and warm timber.', '/images/villa-elevation.jpg', array['/images/villa-elevation.jpg']::text[], true, 2),
('sunrise-corporate-campus', 'Sunrise Corporate Campus', 'Commercial', 'Hyderabad', '2025', '2,40,000 sq.ft', 'A multi-block campus delivered in phases while the site stayed live.', '/images/campus-rising.webp', array['/images/campus-rising.webp','/images/corporate-dusk.webp']::text[], true, 3),
('teak-house-residence', 'Teak House Residence', 'Residential', 'Hyderabad', '2024', '3,600 sq.ft', 'Three floors of family living with timber-clad volumes and jaali screens.', '/images/residence-facade.jpg', array['/images/residence-facade.jpg']::text[], true, 4),
('skyline-tower', 'Skyline Tower', 'Commercial', 'Hyderabad', 'Ongoing', '3,10,000 sq.ft', 'A twelve-storey RCC frame rising floor by floor, stone cladding underway.', '/images/tower-structure.webp', array['/images/tower-structure.webp','/images/crane-formwork.jpg']::text[], true, 5),
('glasshouse-healthcare', 'Glasshouse Healthcare', 'Commercial', 'Hyderabad', '2023', '95,000 sq.ft', 'A calm, daylight-filled facility with a deep cantilevered porte-cochère.', '/images/glass-commercial.webp', array['/images/glass-commercial.webp']::text[], false, 6),
('crestline-offices', 'Crestline Offices', 'Commercial', 'Hyderabad', '2023', '80,000 sq.ft', 'Curtain-wall offices with a crisp stone frame.', '/images/corporate-dusk.webp', array['/images/corporate-dusk.webp']::text[], false, 7),
('structural-works-phase-2', 'Structural Works — Phase II', 'Structure', 'Hyderabad', '2025', '1,60,000 sq.ft', 'Formwork, rebar and slab cycles on a seven-day rhythm.', '/images/crane-formwork.jpg', array['/images/crane-formwork.jpg','/images/crane-site.jpg']::text[], false, 8)
on conflict do nothing;

insert into services (slug, title, tagline, summary, body, cover_url, features, sort) values
('residential-construction', 'Residential Construction', 'Homes built to outlive generations.', 'Independent villas, duplexes and apartments — design coordination to key handover.', 'From soil test to housewarming, we run every trade on your home under one roof. One team, one schedule, one point of accountability.

You get weekly site updates, transparent material bills and a structure engineered to last.', '/images/villa-elevation.jpg', array['Villas & duplexes','Apartment blocks','Elevation & facade','Turnkey handover']::text[], 1),
('commercial-construction', 'Commercial Construction', 'Workplaces that work as hard as you do.', 'Offices, retail, hospitals and campuses delivered with industrial discipline.', 'Commercial projects live and die by schedule. We plan crane cycles, slab pours and facade packages so your building opens on the date you promised your tenants.

Structural steel, RCC, curtain wall, MEP — coordinated end to end.', '/images/night-commercial.webp', array['Office buildings','Retail & showrooms','Healthcare','Campuses']::text[], 2),
('structural-works', 'Structural & RCC Works', 'The part no one sees. The part that matters most.', 'Excavation, foundations, RCC frames, slabs and formwork — engineered and executed.', 'Every legend stands on its foundation. Our structural teams handle excavation, piling, footing, columns, beams and slabs with tested concrete and certified steel.

Quality checks at every pour, documented for you.', '/images/crane-formwork.jpg', array['Excavation & piling','Foundations','RCC frame','Formwork & slabs']::text[], 3),
('turnkey-projects', 'Turnkey Projects', 'Hand us the land. We hand you the keys.', 'Approvals, design, build, finish and handover — a single contract.', 'Turnkey means you deal with one company for everything: approvals, architecture coordination, structure, finishes, MEP and landscaping.

Fixed scope, clear milestones, no finger-pointing between contractors.', '/images/campus-rising.webp', array['Approvals support','Design coordination','Build & finish','Landscape & handover']::text[], 4)
on conflict do nothing;

insert into reviews (name, role, quote, rating, sort) values
('Ravi Kumar', 'Villa owner', 'They treated our home like their own. Every week we got photos and an honest update. Delivered on time, no surprises.', 5, 1),
('Anitha Reddy', 'Director, retail chain', 'Our showroom was ready two weeks before the festive season. The finish quality is outstanding.', 5, 2),
('Suresh Babu', 'Apartment developer', 'Disciplined site, clean safety record and a team that actually picks up the phone.', 5, 3),
('Dr. Prakash', 'Hospital promoter', 'Complex MEP, tight timelines — Legend Infra coordinated everything without us chasing anyone.', 5, 4)
on conflict do nothing;

insert into faqs (question, answer, sort) values
('Do you handle both residential and commercial projects?', 'Yes. We build independent homes, villas and apartments as well as offices, retail, healthcare and campus buildings — end to end.', 1),
('What does ''end to end'' include?', 'Site survey, soil testing, approvals support, design coordination, structure, finishes, MEP, and final handover. One contract, one team.', 2),
('How do you keep me updated during construction?', 'You get weekly progress photos and a short report on WhatsApp, plus scheduled site visits with the project engineer.', 3),
('How is pricing structured?', 'We share a detailed BOQ-based estimate after understanding your plan. Payments are linked to clear construction milestones.', 4),
('How long does a typical home take?', 'A G+1 independent house typically takes 8–11 months depending on design and finishes. We give you a written schedule before we start.', 5),
('Which materials do you use?', 'Branded cement and TMT steel, tested concrete mixes and certified fittings. Material specifications are written into your agreement.', 6)
on conflict do nothing;

insert into posts (slug, title, excerpt, body, cover_url, published_at, published) values
('why-foundations-decide-everything', 'Why foundations decide everything', 'What happens below ground in the first month defines the next fifty years.', 'The foundation is the most important thing we build and the one you will never see.

Before a single column rises we test the soil, design footings for the real load and pour with tested concrete. Skipping any of this saves days and costs decades.

When you choose a builder, ask how they handle the first month. It tells you everything.', '/images/crane-site.jpg', '2026-10-12', true),
('planning-your-dream-home', 'Planning your dream home: a builder''s checklist', 'Ten decisions to lock in before construction starts.', 'Good homes are decided on paper. Finalise your floor plan, structural drawings, elevation, electrical points and plumbing layout before ground-breaking.

Every change during construction costs time and money. Every decision made early saves both.', '/images/residence-facade.jpg', '2026-09-02', true),
('inside-a-slab-cycle', 'Inside a seven-day slab cycle', 'How formwork, rebar and concrete come together, floor after floor.', 'On a commercial tower, rhythm is everything. Formwork goes up, rebar is tied and inspected, services are sleeved and concrete is poured — then we repeat.

A steady cycle means a predictable handover date.', '/images/crane-formwork.jpg', '2026-08-18', true)
on conflict do nothing;
