// Static information pages in the three languages. Edit the text here for each client.
// These are placeholder policies for the demo store: replace them with the client's real ones.
import type { Locale } from "@/config/store";

export type Section = { h: string; p: string[] };
export type InfoPage = { title: string; intro: string; sections: Section[] };

export const infoSlugs = ["about", "shipping-returns", "size-guide", "faq", "contact", "privacy", "terms"] as const;
export type InfoSlug = (typeof infoSlugs)[number];

/** EU size → foot length in cm, for the size guide table. */
export const sizeChart: [string, string][] = [
  ["40", "25.5"],
  ["41", "26.0"],
  ["42", "26.7"],
  ["43", "27.3"],
  ["44", "28.0"],
  ["45", "28.7"],
];

export const sizeChartHead: Record<Locale, [string, string]> = {
  en: ["EU size", "Foot length (cm)"],
  fr: ["Taille EU", "Longueur du pied (cm)"],
  ar: ["المقاس الأوروبي", "طول القدم (سم)"],
};

export const infoPages: Record<Locale, Record<InfoSlug, InfoPage>> = {
  en: {
    about: {
      title: "About us",
      intro: "We sell sneakers we would wear ourselves: comfortable, well made and fairly priced.",
      sections: [
        { h: "What we do", p: ["We pick a small range of sneakers every season and describe each pair honestly, with real sizes, colors and stock."] },
        { h: "A demo store", p: ["This website is a demonstration. Products, prices and orders here are examples and nothing is actually shipped."] },
      ],
    },
    "shipping-returns": {
      title: "Shipping & returns",
      intro: "Simple rules, so you know what to expect before you order.",
      sections: [
        { h: "Shipping", p: ["We ship to the countries listed at checkout. Delivery usually takes 3 to 7 working days after your order is confirmed.", "Shipping is a flat fee, and it is free above the amount shown at the top of the site."] },
        { h: "Returns", p: ["You can return unworn pairs in their original box within 30 days of delivery.", "Contact us with your order number and we will send you the return instructions. Refunds go back to the original payment method."] },
      ],
    },
    "size-guide": {
      title: "Size guide",
      intro: "Measure your foot and pick the matching size. If you are between two sizes, choose the larger one.",
      sections: [
        { h: "How to measure", p: ["Stand on a sheet of paper, mark the heel and the longest toe, and measure the distance in centimeters.", "Measure in the evening, when feet are at their largest."] },
      ],
    },
    faq: {
      title: "Frequently asked questions",
      intro: "Quick answers to the most common questions.",
      sections: [
        { h: "Do I need an account to order?", p: ["You can browse and fill your cart freely. You sign in with Google when you are ready to pay."] },
        { h: "Which payment methods do you accept?", p: ["Bank cards, processed securely by Stripe. We never see or store your card number."] },
        { h: "Can I change or cancel an order?", p: ["Write to us as soon as possible. We can change or cancel an order that has not shipped yet."] },
        { h: "How do I know my size?", p: ["See the size guide, and check the sizes listed on each product page."] },
      ],
    },
    contact: {
      title: "Contact",
      intro: "Questions about an order or a product? We reply within two working days.",
      sections: [{ h: "Email", p: ["Write to us at the address below and mention your order number if you have one."] }],
    },
    privacy: {
      title: "Privacy",
      intro: "What we collect and why, in plain words.",
      sections: [
        { h: "What we collect", p: ["Your name and email from your Google account, your cart, favorites and orders, and the shipping address you enter when you pay."] },
        { h: "How we use it", p: ["Only to run your account and deliver your orders. We do not sell your data. Card details are handled by Stripe and never reach our servers."] },
        { h: "Your rights", p: ["You can ask us to see or delete your data at any time by writing to the contact address."] },
      ],
    },
    terms: {
      title: "Terms of sale",
      intro: "The rules that apply when you order from this store.",
      sections: [
        { h: "Orders", p: ["An order is confirmed once payment succeeds. Prices include the discount shown and exclude shipping unless stated."] },
        { h: "Stock", p: ["If an item sells out while you pay, the order is cancelled and you are refunded automatically."] },
        { h: "Demo notice", p: ["This is a demonstration store. No goods are sold or shipped."] },
      ],
    },
  },
  fr: {
    about: {
      title: "À propos",
      intro: "Nous vendons des baskets que nous porterions nous-mêmes : confortables, bien faites et à prix juste.",
      sections: [
        { h: "Ce que nous faisons", p: ["Chaque saison, nous choisissons une petite gamme de baskets et décrivons chaque paire honnêtement, avec les vraies tailles, couleurs et stocks."] },
        { h: "Une boutique de démonstration", p: ["Ce site est une démonstration. Les produits, prix et commandes sont des exemples et rien n'est réellement expédié."] },
      ],
    },
    "shipping-returns": {
      title: "Livraison et retours",
      intro: "Des règles simples, pour savoir à quoi s'attendre avant de commander.",
      sections: [
        { h: "Livraison", p: ["Nous livrons dans les pays proposés au paiement. La livraison prend généralement de 3 à 7 jours ouvrés après confirmation de la commande.", "Les frais de port sont fixes, et gratuits au-delà du montant affiché en haut du site."] },
        { h: "Retours", p: ["Vous pouvez retourner les paires non portées, dans leur boîte d'origine, sous 30 jours après la livraison.", "Écrivez-nous avec votre numéro de commande et nous vous enverrons les instructions. Le remboursement se fait sur le moyen de paiement d'origine."] },
      ],
    },
    "size-guide": {
      title: "Guide des tailles",
      intro: "Mesurez votre pied et choisissez la taille correspondante. Entre deux tailles, prenez la plus grande.",
      sections: [
        { h: "Comment mesurer", p: ["Placez-vous sur une feuille, marquez le talon et l'orteil le plus long, puis mesurez la distance en centimètres.", "Mesurez le soir, quand les pieds sont les plus grands."] },
      ],
    },
    faq: {
      title: "Questions fréquentes",
      intro: "Des réponses rapides aux questions les plus courantes.",
      sections: [
        { h: "Faut-il un compte pour commander ?", p: ["Vous pouvez parcourir le site et remplir votre panier librement. Vous vous connectez avec Google au moment de payer."] },
        { h: "Quels moyens de paiement acceptez-vous ?", p: ["Les cartes bancaires, traitées de façon sécurisée par Stripe. Nous ne voyons ni ne conservons jamais votre numéro de carte."] },
        { h: "Puis-je modifier ou annuler une commande ?", p: ["Écrivez-nous au plus vite. Nous pouvons modifier ou annuler une commande qui n'est pas encore expédiée."] },
        { h: "Comment connaître ma taille ?", p: ["Consultez le guide des tailles et les tailles indiquées sur chaque fiche produit."] },
      ],
    },
    contact: {
      title: "Contact",
      intro: "Une question sur une commande ou un produit ? Nous répondons sous deux jours ouvrés.",
      sections: [{ h: "E-mail", p: ["Écrivez-nous à l'adresse ci-dessous en indiquant votre numéro de commande si vous en avez un."] }],
    },
    privacy: {
      title: "Confidentialité",
      intro: "Ce que nous collectons et pourquoi, en termes simples.",
      sections: [
        { h: "Ce que nous collectons", p: ["Votre nom et votre e-mail depuis votre compte Google, votre panier, vos favoris et vos commandes, ainsi que l'adresse de livraison saisie au paiement."] },
        { h: "Comment nous l'utilisons", p: ["Uniquement pour gérer votre compte et livrer vos commandes. Nous ne vendons pas vos données. Les données de carte sont traitées par Stripe et n'arrivent jamais sur nos serveurs."] },
        { h: "Vos droits", p: ["Vous pouvez demander à consulter ou supprimer vos données à tout moment en écrivant à l'adresse de contact."] },
      ],
    },
    terms: {
      title: "Conditions de vente",
      intro: "Les règles qui s'appliquent lorsque vous commandez dans cette boutique.",
      sections: [
        { h: "Commandes", p: ["Une commande est confirmée lorsque le paiement aboutit. Les prix incluent la remise affichée et excluent la livraison sauf mention contraire."] },
        { h: "Stock", p: ["Si un article est épuisé pendant votre paiement, la commande est annulée et vous êtes remboursé automatiquement."] },
        { h: "Avis de démonstration", p: ["Ceci est une boutique de démonstration. Aucun produit n'est vendu ni expédié."] },
      ],
    },
  },
  ar: {
    about: {
      title: "من نحن",
      intro: "نبيع أحذية رياضية كنا سنرتديها بأنفسنا: مريحة ومتقنة الصنع وبسعر عادل.",
      sections: [
        { h: "ماذا نفعل", p: ["نختار كل موسم مجموعة صغيرة من الأحذية ونصف كل زوج بصدق، مع المقاسات والألوان والمخزون الحقيقي."] },
        { h: "متجر تجريبي", p: ["هذا الموقع عرض تجريبي. المنتجات والأسعار والطلبات هنا أمثلة ولا يُشحن أي شيء فعلياً."] },
      ],
    },
    "shipping-returns": {
      title: "الشحن والإرجاع",
      intro: "قواعد بسيطة لتعرف ما تتوقعه قبل الطلب.",
      sections: [
        { h: "الشحن", p: ["نشحن إلى الدول المعروضة عند الدفع. يستغرق التوصيل عادة من 3 إلى 7 أيام عمل بعد تأكيد الطلب.", "رسوم الشحن ثابتة، وهي مجانية فوق المبلغ المعروض في أعلى الموقع."] },
        { h: "الإرجاع", p: ["يمكنك إرجاع الأحذية غير المستعملة في علبتها الأصلية خلال 30 يوماً من التسليم.", "راسلنا برقم طلبك وسنرسل لك تعليمات الإرجاع. يعود المبلغ إلى وسيلة الدفع الأصلية."] },
      ],
    },
    "size-guide": {
      title: "دليل المقاسات",
      intro: "قس قدمك واختر المقاس المناسب. إن كنت بين مقاسين فاختر الأكبر.",
      sections: [
        { h: "كيف تقيس", p: ["قف على ورقة، وضع علامة عند الكعب وعند أطول إصبع، ثم قس المسافة بالسنتيمتر.", "قس في المساء، حين تكون القدم في أكبر حجم لها."] },
      ],
    },
    faq: {
      title: "الأسئلة الشائعة",
      intro: "إجابات سريعة عن أكثر الأسئلة تكراراً.",
      sections: [
        { h: "هل أحتاج حساباً لأطلب؟", p: ["يمكنك التصفح وملء السلة بحرية. تسجّل الدخول بحساب Google عندما تكون جاهزاً للدفع."] },
        { h: "ما وسائل الدفع المقبولة؟", p: ["البطاقات المصرفية، وتعالجها Stripe بأمان. لا نرى رقم بطاقتك ولا نحتفظ به."] },
        { h: "هل أستطيع تعديل الطلب أو إلغاءه؟", p: ["راسلنا في أقرب وقت. نستطيع تعديل أو إلغاء الطلب ما دام لم يُشحن."] },
        { h: "كيف أعرف مقاسي؟", p: ["راجع دليل المقاسات والمقاسات المعروضة في صفحة كل منتج."] },
      ],
    },
    contact: {
      title: "تواصل معنا",
      intro: "لديك سؤال عن طلب أو منتج؟ نرد خلال يومي عمل.",
      sections: [{ h: "البريد الإلكتروني", p: ["راسلنا على العنوان أدناه واذكر رقم طلبك إن وُجد."] }],
    },
    privacy: {
      title: "الخصوصية",
      intro: "ما نجمعه ولماذا، بكلمات بسيطة.",
      sections: [
        { h: "ما نجمعه", p: ["اسمك وبريدك من حساب Google، وسلتك ومفضلتك وطلباتك، وعنوان الشحن الذي تدخله عند الدفع."] },
        { h: "كيف نستعمله", p: ["فقط لتشغيل حسابك وتوصيل طلباتك. لا نبيع بياناتك. بيانات البطاقة تعالجها Stripe ولا تصل إلى خوادمنا."] },
        { h: "حقوقك", p: ["يمكنك أن تطلب الاطلاع على بياناتك أو حذفها في أي وقت بمراسلة عنوان التواصل."] },
      ],
    },
    terms: {
      title: "شروط البيع",
      intro: "القواعد التي تسري عند الطلب من هذا المتجر.",
      sections: [
        { h: "الطلبات", p: ["يتأكد الطلب عند نجاح الدفع. الأسعار تشمل الخصم المعروض ولا تشمل الشحن ما لم يُذكر غير ذلك."] },
        { h: "المخزون", p: ["إن نفد منتج أثناء دفعك يُلغى الطلب ويُعاد إليك المبلغ تلقائياً."] },
        { h: "تنبيه تجريبي", p: ["هذا متجر تجريبي. لا يُباع ولا يُشحن أي منتج."] },
      ],
    },
  },
};
