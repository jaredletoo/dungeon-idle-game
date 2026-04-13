// 魔物图鉴 (100种)
// 设计思路：按"食材"风格，分为普通下级，中级，上级，传说级
// rarity: 0=Common, 1=Uncommon, 2=Rare, 3=Epic, 4=Legendary
// habitat: 1-10 (适宜深度)

const monsters = [
    // === 普通下级 (Common) ===
    { name: "蛞蝓少女 (Slug Girl)", img: "https://placehold.co/200x300/2a2a35/e0e0e0?text=Slug+Girl", hpMulti: 0.4, atkMulti: 0.3, desc: "虽然粘，但做汤很鲜。", loot: 5, drop: {name: "蛞蝓粘液", chance: 0.4}, rarity: 0, habitat: 1 },
    { name: "蚯蚓少女 (Earthworm Girl)", img: "https://placehold.co/200x300/5d4037/e0e0e0?text=Earthworm+Girl", hpMulti: 0.3, atkMulti: 0.2, desc: "处理干净可以油炸。", loot: 3, drop: {name: "肥虫肉", chance: 0.3}, rarity: 0, habitat: 1 },
    { name: "蝙蝠少女 (Bat Girl)", img: "https://placehold.co/200x300/1a1a1a/e0e0e0?text=Bat+Girl", hpMulti: 0.5, atkMulti: 0.5, desc: "烤熟后像鸡肉。", loot: 6, drop: {name: "蝙蝠翅膀", chance: 0.3}, rarity: 0, habitat: 1 },
    { name: "骷髅少女 (Skeleton Girl)", img: "https://placehold.co/200x300/111111/e0e0e0?text=Skeleton+Girl", hpMulti: 0.8, atkMulti: 0.8, desc: "骨髓有点咸。", loot: 10, drop: {name: "旧生锈剑", chance: 0.2}, rarity: 0, habitat: 1 },
    { name: "青蛙少女 (Frog Girl)", img: "https://placehold.co/200x300/2e7d32/e0e0e0?text=Frog+Girl", hpMulti: 0.4, atkMulti: 0.4, desc: "腿部肉质最鲜美。", loot: 5, drop: {name: "青蛙腿", chance: 0.5}, rarity: 0, habitat: 1 },
    { name: "哥布林少女 (Goblin Girl)", img: "https://placehold.co/200x300/33691e/e0e0e0?text=Goblin+Girl", hpMulti: 0.9, atkMulti: 1.0, desc: "喜欢偷东西，肉酸。", loot: 12, drop: {name: "哥布林耳朵", chance: 0.4}, rarity: 0, habitat: 2 },
    { name: "蜘蛛少女 (Spider Girl)", img: "https://placehold.co/200x300/263238/e0e0e0?text=Spider+Girl", hpMulti: 0.6, atkMulti: 0.7, desc: "腿像虾仁。", loot: 8, drop: {name: "蛛丝", chance: 0.6}, rarity: 0, habitat: 2 },
    { name: "史莱姆少女 (Slime Girl)", img: "https://placehold.co/200x300/00bcd4/e0e0e0?text=Slime+Girl", hpMulti: 0.7, atkMulti: 0.4, desc: "做果冻不错。", loot: 7, drop: {name: "史莱姆凝胶", chance: 0.7}, rarity: 0, habitat: 1 },
    { name: "岩石少女 (Rock Girl)", img: "https://placehold.co/200x300/546e7a/e0e0e0?text=Rock+Girl", hpMulti: 2.0, atkMulti: 0.1, desc: "搬回去做门槛。", loot: 2, drop: {name: "铁矿石", chance: 0.1}, rarity: 0, habitat: 1 },
    
    // === 中级 (Uncommon) ===
    { name: "鼠少女 (Rat Girl)", img: "https://placehold.co/200x300/795548/e0e0e0?text=Rat+Girl", hpMulti: 1.2, atkMulti: 1.5, desc: "尾巴比肉好吃。", loot: 18, drop: {name: "鼠尾", chance: 0.5}, rarity: 1, habitat: 2 },
    { name: "狼少女 (Wolf Girl)", img: "https://placehold.co/200x300/3e2723/e0e0e0?text=Wolf+Girl", hpMulti: 2.5, atkMulti: 2.5, desc: "做腊肉一级棒。", loot: 30, drop: {name: "狼牙", chance: 0.5}, rarity: 1, habitat: 4 },
    { name: "熊少女 (Bear Girl)", img: "https://placehold.co/200x300/4e342e/e0e0e0?text=Bear+Girl", hpMulti: 4.0, atkMulti: 2.0, desc: "熊掌是绝品。", loot: 40, drop: {name: "熊掌", chance: 0.2}, rarity: 1, habitat: 4 },
    { name: "蛇少女 (Snake Girl)", img: "https://placehold.co/200x300/1b5e20/e0e0e0?text=Snake+Girl", hpMulti: 1.5, atkMulti: 2.0, desc: "蛇羹大补。", loot: 22, drop: {name: "蛇胆", chance: 0.4}, rarity: 1, habitat: 3 },
    { name: "蜈蚣少女 (Centipede Girl)", img: "https://placehold.co/200x300/bf360c/e0e0e0?text=Centipede+Girl", hpMulti: 2.0, atkMulti: 2.5, desc: "油炸后像薯片。", loot: 28, drop: {name: "蜈蚣壳", chance: 0.5}, rarity: 1, habitat: 3 },
    { name: "翼手龙少女 (Pterosaur Girl)", img: "https://placehold.co/200x300/ff6f00/e0e0e0?text=Pterosaur+Girl", hpMulti: 3.0, atkMulti: 3.0, desc: "翼膜口感像鸭肉。", loot: 35, drop: {name: "翼手龙皮", chance: 0.3}, rarity: 1, habitat: 4 },

    // === 稀有 (Rare) ===
    { name: "鸡蛇少女 (Cockatrice Girl)", img: "https://placehold.co/200x300/fbc02d/e0e0e0?text=Cockatrice+Girl", hpMulti: 2.5, atkMulti: 1.8, desc: "还是雏鸟，肉质最嫩。", loot: 45, drop: {name: "石化羽毛", chance: 0.15}, rarity: 2, habitat: 5 },
    { name: "骑士少女 (Knight Girl)", img: "https://placehold.co/200x300/607d8b/e0e0e0?text=Knight+Girl", hpMulti: 6.0, atkMulti: 4.0, desc: "生锈的剑比肉值钱。", loot: 60, drop: {name: "生锈巨剑", chance: 0.1}, rarity: 2, habitat: 5 },
    { name: "蜥蜴少女 (Lizard Girl)", img: "https://placehold.co/200x300/d84315/e0e0e0?text=Lizard+Girl", hpMulti: 4.0, atkMulti: 3.5, desc: "尾巴可以做烤串。", loot: 55, drop: {name: "火蜥蜴尾", chance: 0.3}, rarity: 2, habitat: 6 },
    { name: "法师少女 (Mage Girl)", img: "https://placehold.co/200x300/4527a8/e0e0e0?text=Mage+Girl", hpMulti: 3.0, atkMulti: 5.0, desc: "灵魂很苦，不建议食用。", loot: 80, drop: {name: "法杖碎片", chance: 0.2}, rarity: 2, habitat: 5 },
    { name: "章鱼少女 (Octopus Girl)", img: "https://placehold.co/200x300/ad1457/e0e0e0?text=Octopus+Girl", hpMulti: 8.0, atkMulti: 4.0, desc: "触手有吸盘，口感弹牙。", loot: 75, drop: {name: "墨汁", chance: 0.5}, rarity: 2, habitat: 6 },
    { name: "树人少女 (Treant Girl)", img: "https://placehold.co/200x300/1b5e20/e0e0e0?text=Treant+Girl", hpMulti: 10.0, atkMulti: 2.0, desc: "年轮越多木头越硬。", loot: 50, drop: {name: "古树芯", chance: 0.1}, rarity: 2, habitat: 7 },

    // === 史诗 (Epic) ===
    { name: "食人花少女 (Man-Eater Girl)", img: "https://placehold.co/200x300/c2185b/e0e0e0?text=ManEater+Girl", hpMulti: 15.0, atkMulti: 6.0, desc: "花瓣可以凉拌，花蕊大补。", loot: 120, drop: {name: "食人花蜜", chance: 0.8}, rarity: 3, habitat: 7 },
    { name: "岩浆少女 (Magma Girl)", img: "https://placehold.co/200x300/b71c1c/e0e0e0?text=Magma+Girl", hpMulti: 12.0, atkMulti: 8.0, desc: "烫得嘴起泡但很香。", loot: 150, drop: {name: "熔核", chance: 0.4}, rarity: 3, habitat: 8 },
    { name: "巨人少女 (Giant Girl)", img: "https://placehold.co/200x300/4a148c/e0e0e0?text=Giant+Girl", hpMulti: 20.0, atkMulti: 10.0, desc: "太大了，只能切块烤。", loot: 180, drop: {name: "巨人手指", chance: 0.2}, rarity: 3, habitat: 8 },
    { name: "红龙少女 (Red Dragon Girl)", img: "https://placehold.co/200x300/d50000/e0e0e0?text=Red+Dragon+Girl", hpMulti: 50.0, atkMulti: 15.0, desc: "虽然只是亚种，肉质也顶级。", loot: 500, drop: {name: "龙牙", chance: 0.8}, rarity: 3, habitat: 8 },
    { name: "白龙少女 (White Dragon Girl)", img: "https://placehold.co/200x300/eceff1/e0e0e0?text=White+Dragon+Girl", hpMulti: 55.0, atkMulti: 16.0, desc: "鳞片可以做盔甲。", loot: 550, drop: {name: "龙鳞", chance: 0.8}, rarity: 3, habitat: 9 },
    { name: "绿龙少女 (Green Dragon Girl)", img: "https://placehold.co/200x300/00a853/e0e0e0?text=Green+Dragon+Girl", hpMulti: 52.0, atkMulti: 15.0, desc: "肉里有微量毒素，刺身口感一绝。", loot: 520, drop: {name: "龙胆", chance: 0.8}, rarity: 3, habitat: 9 },
    { name: "宝箱怪少女 (Mimic Girl)", img: "https://placehold.co/200x300/fdd835/e0e0e0?text=Mimic+Girl", hpMulti: 30.0, atkMulti: 20.0, desc: "被吃掉后从内部攻击。", loot: 1000, drop: {name: "金钥匙", chance: 0.05}, rarity: 3, habitat: 5 },
    { name: "钢铁少女 (Steel Girl)", img: "https://placehold.co/200x300/607d8b/e0e0e0?text=Steel+Girl", hpMulti: 40.0, atkMulti: 20.0, desc: "全身钢铁，导电导热。", loot: 300, drop: {name: "高阶魔像核心", chance: 0.1}, rarity: 3, habitat: 8 },

    // === 传说 (Legendary) ===
    { name: "炎龙姬 (Flame Dragon Lord)", img: "https://placehold.co/200x300/ff1744/e0e0e0?text=Flame+Dragon+Lord", hpMulti: 200.0, atkMulti: 50.0, desc: "传说中的究极食材！全身是宝。", loot: 5000, drop: {name: "炎龙核心", chance: 1.0}, rarity: 4, habitat: 10 },
    { name: "水龙姬 (Water Dragon Lord)", img: "https://placehold.co/200x300/2979ff/e0e0e0?text=Water+Dragon+Lord", hpMulti: 220.0, atkMulti: 45.0, desc: "鳞片如冰，肉质如春风。", loot: 5500, drop: {name: "水龙珠", chance: 1.0}, rarity: 4, habitat: 10 },
    { name: "料理长 (Chef Lord)", img: "https://placehold.co/200x300/ff9100/e0e0e0?text=Chef+Lord", hpMulti: 100.0, atkMulti: 30.0, desc: "自称只为王者烹饪。", loot: 3000, drop: {name: "万能调味粉", chance: 0.5}, rarity: 4, habitat: 9 },
    { name: "恶魔少女 (Demon Girl)", img: "https://placehold.co/200x300/3d5afe/e0e0e0?text=Demon+Girl", hpMulti: 300.0, atkMulti: 60.0, desc: "烤过之后肉柴，但力量仍在。", loot: 8000, drop: {name: "恶魔之角", chance: 1.0}, rarity: 4, habitat: 10 },
    { name: "泰坦少女 (Titan Girl)", img: "https://placehold.co/200x300/651fff/e0e0e0?text=Titan+Girl", hpMulti: 500.0, atkMulti: 80.0, desc: "遗迹的守护者，肉硬得很。", loot: 10000, drop: {name: "泰坦心脏", chance: 0.8}, rarity: 4, habitat: 10 },
    { name: "创世神像 (Genesis Statue)", img: "https://placehold.co/200x300/ffff00/e0e0e0?text=Genesis+Statue", hpMulti: 1000.0, atkMulti: 100.0, desc: "只是石像，但似乎有生命。", loot: 99999, drop: {name: "神的启示", chance: 0.01}, rarity: 4, habitat: 10 }
];

// 将数据挂载到全局对象上
window.monstersData = monsters;