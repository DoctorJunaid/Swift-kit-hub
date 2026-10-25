const fs = require('fs');
let code = fs.readFileSync('src/config/routesData.js', 'utf8');

code = code.replace(
`      { question: "How do I calculate TikTok Break-Even ROAS?", answer: "Break-Even ROAS = Retail Price ÷ (Retail Price − Landed COGS − Shipping & Packaging − Payment Processing Fees − Return Drag). If your product sells for $60 and total expenses equal $35, your pre-ad margin is $25, requiring a 2.40x Break-Even ROAS floor ($60 ÷ $25)." },
  },`,
`      { question: "How do I calculate TikTok Break-Even ROAS?", answer: "Break-Even ROAS = Retail Price ÷ (Retail Price − Landed COGS − Shipping & Packaging − Payment Processing Fees − Return Drag). If your product sells for $60 and total expenses equal $35, your pre-ad margin is $25, requiring a 2.40x Break-Even ROAS floor ($60 ÷ $25)." }
    ]
  },`
);

fs.writeFileSync('src/config/routesData.js', code);
