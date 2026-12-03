---
title: 首页
description: 立足中国的跨境医疗服务，由瑞典创立的团队引导国际患者找到合适的医疗机构。
layout: home
home:
  hero:
    eyebrow: "国际患者服务 · 中国"
    title: "我们不是医生，我们是您在中国就医的向导。"
    highlight: "我们是您在中国就医的向导"
    text: "医院预约、专家匹配、医疗签证邀请函、住宿与交通——全部用您的语言为您安排妥当。"
    background: images/stock/hero-consultation.jpg
    wizard:
      title: 这里适合您吗？
      intro: 两个简单的问题，我们会为您指引方向。
      progress: "第 {n} 个问题，共 {total} 个"
      back: 返回
      restart: 重新开始
      needQuestion: 您在寻找什么？
      needs:
        - id: diagnostics
          label: 诊断检查
          hint: 影像、检验与明确的结论
        - id: health-check-ups
          label: 健康体检
          hint: 身体无恙时的全面检查
        - id: surgery
          label: 外科手术
          hint: 择期手术
        - id: cancer-care
          label: 肿瘤诊疗
          hint: 二次诊疗意见与治疗
        - id: specialist-clinics
          label: 专科门诊
          hint: 眼科、口腔与儿童医疗
        - id: traditional-chinese-medicine
          label: 中医
          hint: 针灸与中药
        - id: clinical-trials
          label: 临床试验
          hint: 新药与新疗法
        - id: not-sure
          label: 还不确定
          hint: 帮我找到合适的方向
      stageQuestion: 您目前处于哪个阶段？
      stages:
        - id: exploring
          label: 只是了解，没有症状
          next: 了解有哪些选择，无需任何承诺。
        - id: symptoms
          label: 有症状，但尚未确诊
          next: 我们帮助您找到合适的专家和所需的检查。
        - id: second-opinion
          label: 已确诊，想听听第二诊疗意见
          next: 专家会审阅您的病历资料，告诉您在中国就医是否会有不同的选择。
        - id: treatment
          label: 已确诊，正在寻找治疗方案
          next: 我们为您匹配医院和医生，并提供书面方案与费用预估，由您决定。
        - id: reviewed
          label: 已完成治疗，想做一次复核
          next: 专家会审阅您的病历和检查结果，我们负责为您翻译。
        - id: urgent
          label: 情况紧急或属于急诊
          next: ""
      urgent:
        title: 如属急诊，请立即拨打当地急救电话。
        text: 我们协助安排的是计划内就医，并非急救服务。遇到紧急医疗问题，请联系急救服务或前往最近的医院。待您安全之后，我们很乐意为您提供帮助。
      result:
        title: 以下是为您整理的信息
        nextLabel: 接下来通常会怎样
        treatmentLink: 了解这项治疗 →
        browseLink: 浏览全部治疗项目 →
        storiesLink: 阅读患者故事 →
        faqLink: 阅读常见问题 →
        cta: 获取个性化方案
        ctaNote: 我们会在 24 小时内回复。
      contact:
        title: 请简单介绍一下您的情况
        mockNote: "演示版本：您在此填写的内容不会被发送到任何地方。"
        required: 必填
        forWhom:
          label: 这是为谁咨询？
          options:
            - id: me
              label: 我自己
            - id: family
              label: 家人
        name: 您的姓名
        channel:
          label: 我们如何联系您？
          options:
            - id: whatsapp
              label: WhatsApp
            - id: wechat
              label: 微信
            - id: email
              label: 电子邮件
        handle: 您的 WhatsApp 号码、微信号或电子邮箱
        country:
          label: 您来自哪个国家？
          placeholder: 请选择国家
          livesInChina: 我目前住在中国
        language:
          label: 您偏好的语言
          options:
            - id: en
              label: English
            - id: zh
              label: 中文
            - id: other
              label: 其他语言（请在备注中说明）
        records:
          label: 您有病历资料吗？
          options:
            - id: "yes"
              label: 有
            - id: "no"
              label: 没有
            - id: unsure
              label: 不确定
        notes:
          label: 还有什么需要我们了解的吗？（选填）
          hint: 请不要填写护照或身份证号码。
        consent: 我同意 MedgatewayChina 就此咨询与我联系。
        submit: 提交我的咨询
      done:
        title: 谢谢，我们已收到您的咨询。
        text: 我们会在 24 小时内通过{channel}回复您。
        mockNote: "演示版本：没有发送任何内容，所填信息仅写入了浏览器控制台。"
    primaryCta:
      label: 免费评估
      slug: index
    secondaryCta:
      label: 了解服务流程
      slug: index
    badges:
      - 24 小时内回复
      - 合作三甲医院
      - 不加收医疗费用
  intro:
    eyebrow: 关于我们
    title: 一支在中国生活多年的瑞典创立团队。
    text: 我们把本地医院网络与国际医疗标准结合起来。我们不会取代您的医生，而是确保您找到合适的医生，并安排好治疗前后的一切。
    image:
      src: images/team.jpg
      alt: 四位同事在明亮的办公室里围着笔记本电脑交流，背景是城市天际线。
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
        - 微信
        - contact@medgatewaychina.com
  steps:
    title: 服务流程
    items:
      - phase: 联系我们
        title: 告诉我们您的情况
        bullets:
          - 发送检查报告和问题——免费，无需承诺。
          - 我们为您匹配合适的医院和医生。
          - 您会收到书面方案和费用估算，由您决定是否继续。
      - phase: 行前准备
        title: 手续由我们办理
        bullets:
          - 办理医疗签证邀请函并确认预约。
          - 出行前支付定金，以及机票和酒店费用。
          - 提供行程指引，并翻译您的病历资料。
      - phase: 在中国
        title: 我们陪在您身边
        bullets:
          - 机场接机并协助酒店入住。
          - 每次就诊都有翻译陪同。
          - 医疗费用直接支付给医院，不经过我们。
      - phase: 回到家乡
        title: 治疗在家乡延续
        bullets:
          - 翻译您的病历和出院小结。
          - 提供可交给您当地医生的交接摘要。
          - 我们的服务全部完成后，才结清服务费用。
  resources:
    title: 还在犹豫？从这里开始。
    video:
      eyebrow: 视频
      title: 出发前，先看一看
      text: 见见接诊国际患者的医生，也看看医院里面是什么样子。
      caption: "陈宇教授，肿瘤内科：“药物是一样的吗？”"
      image:
        src: images/hero.jpg
        alt: 身穿白大褂的医生在电脑屏幕前向面带微笑的患者讲解检查结果。
      linkLabel: 认识医生 →
      slug: stories
    story:
      eyebrow: 患者故事
      title: 和您一样的患者
      quotes:
        - tag: 骨科 · 瑞典
          text: "“我在国内等了十四个月才能做膝关节置换。到上海十一天后，我已经能拄着助行架走路了。”"
          caption: Lars P.，膝关节置换
        - tag: 肿瘤科 · 英国
          text: "“与顶尖肿瘤专家的在线会诊，让我在一周内得到了明确的答案，还有一个我负担得起的治疗方案。”"
          caption: Sarah K.，第二诊疗意见
      linkLabel: 阅读患者故事 →
      slug: stories
    faq:
      eyebrow: 常见问题
      title: 直接给您答案
      text: 患者在预订之前最常问的问题。
      questions:
        - 我需要签证吗？
        - 治疗需要多少钱？
        - 我回国后会怎样？
      linkLabel: 全部问题 →
      slug: faq
  stats:
    items:
      - value: 30+
        label: 合作三甲医院
      - value: 1,200+
        label: 2019 年以来服务患者
      - value: 15+
        label: 覆盖专科
  cta:
    title: 不确定从哪里开始？
    text: 告诉我们您的情况——我们会在 24 小时内回复。
    button: 免费评估
    notes: 无需承诺 · 免费咨询 · WhatsApp / 微信 / 邮件
---
