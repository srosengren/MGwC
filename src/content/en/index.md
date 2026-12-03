---
title: Home
description: Cross-border medical services in China, with a Swedish-founded team that guides international patients to the right care.
layout: home
home:
  hero:
    eyebrow: "INTERNATIONAL PATIENT SERVICES · CHINA"
    title: "We're not doctors — we're your guides to the right care in China."
    highlight: "we're your guides"
    text: "Hospital appointments, specialist matching, medical visa letters, accommodation and transport — all arranged for you, in your language."
    background: images/stock/hero-consultation.jpg
    wizard:
      title: Is this the right care for you?
      intro: Two quick questions, and we'll point you to the right place.
      progress: "Question {n} of {total}"
      back: Back
      restart: Start over
      needQuestion: What are you looking for?
      needs:
        - id: diagnostics
          label: Diagnostics
          hint: Scans, tests and a clear answer
        - id: health-check-ups
          label: Health check-up
          hint: A full check while you feel well
        - id: surgery
          label: Surgery
          hint: Planned operations
        - id: cancer-care
          label: Cancer care
          hint: Second opinions and treatment
        - id: specialist-clinics
          label: Specialist clinics
          hint: Eye, dental and children's care
        - id: traditional-chinese-medicine
          label: Traditional Chinese medicine
          hint: Acupuncture and herbal medicine
        - id: clinical-trials
          label: Clinical trials
          hint: New drugs and therapies
        - id: not-sure
          label: Not sure yet
          hint: Help me find the right place
      stageQuestion: Where are you on your journey?
      stages:
        - id: exploring
          label: Just exploring, no symptoms
          next: Read about what is available. There is no commitment.
        - id: symptoms
          label: I have symptoms but no diagnosis
          next: We help you find the right specialist and the tests you need.
        - id: second-opinion
          label: I have a diagnosis and want a second opinion
          next: A specialist reviews your records and tells you whether care in China would offer something different.
        - id: treatment
          label: I have a diagnosis and am looking for treatment
          next: We match you with a hospital and doctor, then send a written plan and cost estimate. You decide.
        - id: reviewed
          label: I have been treated and want a review
          next: A specialist reviews your records and results, and we translate them for you.
        - id: urgent
          label: It is urgent or an emergency
          next: ""
      urgent:
        title: If this is an emergency, call your local emergency number now.
        text: We coordinate planned care and are not an emergency service. For urgent medical problems, contact emergency services or go to the nearest hospital. We are glad to help once you are safe.
      result:
        title: Here is what that looks like
        nextLabel: What usually happens next
        treatmentLink: Read about this treatment →
        browseLink: Browse all treatments →
        storiesLink: Read patient stories →
        faqLink: Read the FAQ →
        cta: Get a personal plan
        ctaNote: We reply within 24 hours.
      contact:
        title: Tell us a little about you
        mockNote: "Mockup: nothing you enter here is sent anywhere."
        required: Required
        forWhom:
          label: Who is this for?
          options:
            - id: me
              label: Me
            - id: family
              label: A family member
        name: Your name
        channel:
          label: How should we reach you?
          options:
            - id: whatsapp
              label: WhatsApp
            - id: wechat
              label: WeChat
            - id: email
              label: Email
        handle: Your WhatsApp number, WeChat ID or email
        country:
          label: Where are you from?
          placeholder: Choose a country
          livesInChina: I live in China now
        language:
          label: Which language do you prefer?
          options:
            - id: en
              label: English
            - id: zh
              label: 中文
            - id: other
              label: Another language (tell us in the notes)
        records:
          label: Do you have medical records?
          options:
            - id: "yes"
              label: "Yes"
            - id: "no"
              label: "No"
            - id: unsure
              label: Not sure
        notes:
          label: Anything else we should know? (optional)
          hint: Please do not include passport or ID numbers.
        consent: I agree that MedgatewayChina may contact me about this request.
        submit: Send my request
      done:
        title: Thank you, we have your request.
        text: We reply within 24 hours on {channel}.
        mockNote: "Mockup: nothing was sent. The answers were only written to the browser console."
    primaryCta:
      label: Get a Free Assessment
      slug: index
    secondaryCta:
      label: See How It Works
      slug: index
    badges:
      - Reply within 24 hours
      - Partner 三甲 top-tier hospitals
      - No medical markup
  intro:
    eyebrow: WHO WE ARE
    title: A Swedish-founded team that has lived in China for years.
    text: We combine local hospital networks with international care standards. We do not replace your doctor — we make sure you reach the right one, and that everything around your treatment is handled.
    image:
      src: images/team.jpg
      alt: Four colleagues gather around a laptop in a bright office with a city skyline behind them.
    partners:
      label: "直付保险合作:"
      items:
        - Cigna
        - AXA
        - Bupa
        - Allianz Care
    contacts:
      label: "联系:"
      items:
        - WhatsApp
        - WeChat 微信
        - contact@medgatewaychina.com
  steps:
    title: How it works
    items:
      - phase: Reach out
        title: Tell us your case
        bullets:
          - Send your reports and questions — free, no commitment.
          - We match you with a suitable hospital and doctor.
          - You receive a written plan and cost estimate, and you decide.
      - phase: Get ready
        title: We handle the paperwork
        bullets:
          - Visa invitation letter and appointments confirmed.
          - A deposit plus flights and hotel are paid before you travel.
          - Travel guidance, with your medical records translated.
      - phase: In China
        title: We're at your side
        bullets:
          - Airport pickup and hotel check-in.
          - An interpreter with you at every appointment.
          - Medical fees are paid directly to the hospital, never through us.
      - phase: Back home
        title: Your care continues at home
        bullets:
          - Your records and discharge summary, translated.
          - A hand-over summary your own doctor can use.
          - Our fee is settled in full only after our services are complete.
  resources:
    title: Still deciding? Start here.
    video:
      eyebrow: Video
      title: See it before you go
      text: Meet the doctors who treat international patients, and look inside the hospitals.
      caption: "Prof. Chen Yu, medical oncology: “Are the drugs the same?”"
      image:
        src: images/hero.jpg
        alt: A doctor in a white coat explains results on a computer screen to a smiling patient.
      linkLabel: Meet the doctors →
      slug: stories
    story:
      eyebrow: Stories
      title: Patients like you
      quotes:
        - tag: ORTHOPEDICS · SWEDEN
          text: "“I had waited fourteen months for a knee replacement at home. Eleven days after landing in Shanghai, I was walking with a frame.”"
          caption: Lars P., knee replacement
        - tag: ONCOLOGY · UK
          text: "“An online consultation with a top oncologist gave me clarity within a week, and a treatment plan I could afford.”"
          caption: Sarah K., second opinion
      linkLabel: Read patient stories →
      slug: stories
    faq:
      eyebrow: FAQ
      title: Straight answers
      text: The questions patients ask before they book.
      questions:
        - Do I need a visa?
        - How much will treatment cost?
        - What happens when I go home?
      linkLabel: All questions →
      slug: faq
  stats:
    items:
      - value: 30+
        label: Partner top-tier (三甲) hospitals
      - value: 1,200+
        label: Patients served since 2019
      - value: 15+
        label: Specialties covered
  cta:
    title: Not sure where to start?
    text: Tell us about your situation — we reply within 24 hours.
    button: Get a Free Assessment
    notes: No commitment · Free enquiry · WhatsApp / WeChat / Email
---
