// 游戏状态
let gameState = {
    resources: {
        gold: 0,
        soul: 0
    },
    stats: {
        hp: 100,
        maxHp: 100,
        atk: 1, // 替换原有的 power
        def: 0, // 新增防御力
        depth: 1
    },
    upgrades: {
        atkLevel: 0,
        defLevel: 0,
        hpLevel: 0
    },
    workers: {
        goblin: 0,
        cultist: 0
    },
    // 新增：装备与Buff
    equipment: {
        weapon: {
            name: "新手木棍",
            damage: 0,
            rarity: 0, // 0: Normal, 1: Magic, 2: Rare, 3: Epic, 4: Legendary
            prefix: "普通的"
        }
    },
    inventory: [], // 背包系统
    buffs: [], // { id, name, duration, effect: { type, value }, source }
    lastSaveTime: Date.now()
};

const config = {
    costs: {
        atkBase: 10,
        atkMulti: 1.5,
        defBase: 15,
        defMulti: 1.6,
        hpBase: 20,
        hpMulti: 1.4,
        goblinBase: 15,
        goblinMulti: 1.15,
        cultistBase: 50,
        cultistMulti: 1.2,
        weaponBase: 50 // 锻造武器基础费用
    },
    production: {
        goblinGold: 1,
        cultistSoul: 1
    },
    explore: {
        goldBase: 1,
        goldMulti: 1.2,
        soulChance: 0.1, // 10% 概率获得灵魂石
        depthThreshold: 10, // 每探索10次深入一层
        eventChance: 0.15 // 15% 探索触发随机事件
    }
};

// 武器前缀库
const weaponPrefixes = [
    { name: "生锈的", damageMulti: 0.8, rarity: 0 },
    { name: "普通的", damageMulti: 1.0, rarity: 0 },
    { name: "锋利的", damageMulti: 1.2, rarity: 1 },
    { name: "精良的", damageMulti: 1.5, rarity: 1 },
    { name: "附魔的", damageMulti: 2.0, rarity: 2 },
    { name: "卓越的", damageMulti: 3.0, rarity: 2 },
    { name: "传奇的", damageMulti: 5.0, rarity: 3 },
    { name: "神级的", damageMulti: 10.0, rarity: 4 }
];

const weaponNames = ["木棍", "短剑", "战斧", "法杖", "巨剑", "弓", "匕首", "锤子"];

// 全局缓存图片，避免每次遇敌都要等API返回
let waifuCache = [];
let isFetchingWaifu = false;

// 预先抓取5张真正的日本动漫图作为缓存
async function fetchWaifuImages() {
    if (isFetchingWaifu || waifuCache.length >= 5) return;
    isFetchingWaifu = true;
    try {
        // 使用高质量日本动漫图片 API Nekos API v4
        const response = await fetch('https://api.nekosapi.com/v4/images/random?limit=5');
        const data = await response.json();
        if (data && data.length > 0) {
            data.forEach(img => waifuCache.push(img.url));
        }
    } catch (e) {
        console.error("Waifu API fetch error:", e);
    }
    isFetchingWaifu = false;
}

// 页面加载时先抓取一波
fetchWaifuImages();

let exploreCount = 0; // 当前层探索次数
let gameLoopInterval;

// 敌人列表 (迷宫饭风格) 将从外部加载
// 如果未加载成功则提供默认怪物
let currentMonsters = [
    { name: "走地菇 (Walking Mushroom)", emoji: "🍄", hpMulti: 0.5, atkMulti: 0.2, desc: "切片煮汤很鲜美", loot: 5, drop: {name: "蘑菇孢子", chance: 0.3}, habitat: 1 },
    { name: "史莱姆 (Slime)", emoji: "💧", hpMulti: 0.8, atkMulti: 0.5, desc: "可以用作天然冷却剂，或者晾干做零食", loot: 8, drop: {name: "史莱姆凝胶", chance: 0.5}, habitat: 1 }
];

// 初始化外部数据
if (window.monstersData && window.monstersData.length > 0) {
    currentMonsters = window.monstersData;
}

// DOM 元素引用
const els = {
    gold: document.getElementById('gold'),
    goldRate: document.getElementById('gold-rate'),
    soul: document.getElementById('soul'),
    soulRate: document.getElementById('soul-rate'),
    playerHp: document.getElementById('player-hp'),
    playerMaxHp: document.getElementById('player-max-hp'),
    playerHpBar: document.getElementById('player-hp-bar'),
    atk: document.getElementById('atk'),
    def: document.getElementById('def'),
    depth: document.getElementById('depth'),
    
    currentWeapon: document.getElementById('current-weapon'),
    weaponDesc: document.getElementById('weapon-desc'),
    inventoryList: document.getElementById('inventory-list'),
    
    encounterArea: document.getElementById('encounter-area'),
    enemyImg: document.getElementById('enemy-img'),
    enemyEmoji: document.getElementById('enemy-emoji'),
    enemyName: document.getElementById('enemy-name'),
    enemyDesc: document.getElementById('enemy-desc'),
    enemyHp: document.getElementById('enemy-hp'),
    enemyMaxHp: document.getElementById('enemy-max-hp'),
    enemyHpBar: document.getElementById('enemy-hp-bar'),
    
    exploreControls: document.getElementById('explore-controls'),
    combatControls: document.getElementById('combat-controls'),
    
    choiceArea: document.getElementById('choice-area'),
    choiceContainer: document.getElementById('choice-container'),
    
    btnExplore: document.getElementById('btn-explore'),
    btnAttack: document.getElementById('btn-attack'),
    
    btnAtk: document.getElementById('btn-upgrade-atk'),
    btnDef: document.getElementById('btn-upgrade-def'),
    btnHp: document.getElementById('btn-upgrade-hp'),
    btnHeal: document.getElementById('btn-heal'),
    costAtk: document.getElementById('cost-atk'),
    costDef: document.getElementById('cost-def'),
    costHp: document.getElementById('cost-hp'),
    
    statusList: document.getElementById('status-list'),
    
    log: document.getElementById('game-log'),
    
    btnSave: document.getElementById('btn-save'),
    btnReset: document.getElementById('btn-reset'),
    
    btnCook: document.getElementById('btn-cook'),
    cookingLog: document.getElementById('cooking-log')
};

// 工具函数：计算费用
function getCost(base, multi, count) {
    return Math.floor(base * Math.pow(multi, count));
}

// 工具函数：添加日志
function addLog(message, type = 'log-event') {
    const li = document.createElement('li');
    const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    li.innerHTML = `[${time}] ${message}`;
    li.className = type;
    
    els.log.insertBefore(li, els.log.firstChild);
    
    // 保持日志数量不超过50条
    if (els.log.children.length > 50) {
        els.log.removeChild(els.log.lastChild);
    }
}

// 移除锻造功能
function forgeWeapon() {
    // No-op - removed
}

// 计算总攻击力
function getTotalAtk() {
    let base = gameState.stats.atk;
    // 加上武器伤害
    base += gameState.equipment.weapon.damage;
    
    // 计算Buff加成
    gameState.buffs.forEach(buff => {
        if (buff.effect.type === 'atk') {
            base += buff.effect.value;
        }
    });
    
    // 保证攻击力最少为1，不会变成负数
    return Math.max(1, Math.floor(base));
}

// 计算总防御力
function getTotalDef() {
    let base = gameState.stats.def;
    
    // 计算Buff加成
    gameState.buffs.forEach(buff => {
        if (buff.effect.type === 'def') {
            base += buff.effect.value;
        }
    });
    
    return Math.max(0, Math.floor(base));
}

// 随机事件系统
function triggerRandomEvent() {
    const events = [
        {
            name: "回复泉水",
            desc: "你发现了一眼泉水，恢复了体力。",
            type: "buff",
            duration: 30, // 30秒
            effect: { type: 'atk', value: 2 },
            msg: "获得了【力量祝福】增益 (攻击力+2，持续30秒)"
        },
        {
            name: "毒雾陷阱",
            desc: "你踩中了陷阱，被毒气侵蚀。",
            type: "debuff",
            duration: 20,
            effect: { type: 'atk', value: -2 },
            msg: "受到了【虚弱诅咒】 (攻击力-2，持续20秒)"
        },
        {
            name: "神秘商人",
            desc: "一个流浪商人向你推销不明药剂。",
            type: "resource",
            // 随机给金币或灵魂石
            run: () => {
                const r = Math.random();
                if (r > 0.5) {
                    const gold = 50 * gameState.stats.depth;
                    gameState.resources.gold += gold;
                    return `商人给了你 ${gold} 金币作为路费。`;
                } else {
                    const soul = 5 * gameState.stats.depth;
                    gameState.resources.soul += soul;
                    return `商人看你骨骼清奇，赠予了 ${soul} 灵魂石。`;
                }
            }
        },
        {
            name: "宝箱",
            desc: "你在角落发现了一个宝箱！",
            type: "loot",
            run: () => {
                const loot = 10 * gameState.stats.depth;
                gameState.resources.gold += loot;
                return `获得了 ${loot} 金币！`;
            }
        }
    ];

    // 随机选一个事件
    const event = events[Math.floor(Math.random() * events.length)];
    
    if (event.type === 'buff' || event.type === 'debuff') {
        // 添加Buff
        addBuff(event.name, event.duration, event.effect);
        addLog(event.msg, event.type === 'buff' ? 'log-upgrade' : 'log-debuff');
    } else if (event.type === 'resource') {
        const msg = event.run();
        addLog(msg, 'log-event');
    }
}

// 添加Buff逻辑
function addBuff(name, duration, effect) {
    const id = Date.now() + Math.random();
    gameState.buffs.push({
        id,
        name,
        duration, // 秒
        effect,
        startTime: Date.now()
    });
    updateStatusUI();
}

// 敌人相关逻辑
let currentEnemy = null; // { hp, maxHp, atk, data }

function spawnEnemy() {
    // 筛选符合当前深度的怪物
    let monsterPool = currentMonsters.filter(m => Math.abs(m.habitat - gameState.stats.depth) <= 2);
    if (monsterPool.length === 0) {
        // Fallback，如果由于某种原因没有找到，随便找几个
        monsterPool = currentMonsters;
    }
    const template = monsterPool[Math.floor(Math.random() * monsterPool.length)];

    // 基础属性基于怪物模板和层数
    const hp = Math.floor(10 * template.hpMulti * (1 + gameState.stats.depth * 0.5));
    const atk = Math.max(1, Math.floor(2 * template.atkMulti * (1 + gameState.stats.depth * 0.2)));

    currentEnemy = {
        hp: hp,
        maxHp: hp,
        atk: atk,
        data: template,
        randomSeed: Math.floor(Math.random() * 100000) // 用于生成随机图片的种子
    };
    
    // 切换UI
    els.encounterArea.style.display = 'flex';
    els.exploreControls.style.display = 'none';
    els.combatControls.style.display = 'block';
    
    updateEnemyUI();
    addLog(`遭遇了 ${template.name}！ ${template.desc} (ATK: ${atk})`, 'log-debuff');
}

function updateEnemyUI() {
    if (!currentEnemy) return;
    
    const template = currentEnemy.data;

    // 尝试使用高质量的随机二次元图片
    if (waifuCache.length > 0) {
        const waifuUrl = waifuCache.pop();
        els.enemyImg.src = waifuUrl;
        els.enemyImg.style.display = 'block';
        els.enemyEmoji.style.display = 'none';
        
        // 异步补充缓存
        fetchWaifuImages();
    } else {
        // 如果API实在没加载出来，暂时使用原版emoji兜底
        els.enemyImg.style.display = 'none';
        els.enemyEmoji.style.display = 'block';
        els.enemyEmoji.innerText = '👾';
    }
    
    // 无论如何都要更新怪物的名字和血量！
    els.enemyName.innerText = currentEnemy.data.name;
    els.enemyDesc.innerText = currentEnemy.data.desc;
    els.enemyHp.innerText = Math.max(0, currentEnemy.hp);
    els.enemyMaxHp.innerText = currentEnemy.maxHp;
    
    const pct = (currentEnemy.hp / currentEnemy.maxHp) * 100;
    els.enemyHpBar.style.width = `${pct}%`;
    
    if (pct < 30) els.enemyHpBar.style.backgroundColor = '#e74c3c';
}

function attackEnemy() {
    if (!currentEnemy) return;
    
    const atk = getTotalAtk();
    const def = getTotalDef();
    
    // 伤害浮动 (攻击力 - 防御力/2)
    // 确保最少造成1点伤害 (除非怪完全无敌)
    const rawDmg = atk - (def * 0.5);
    const damage = Math.max(1, Math.floor(rawDmg * (0.8 + Math.random() * 0.4)));
    
    currentEnemy.hp -= damage;
    addLog(`你对 ${currentEnemy.data.name} 造成了 ${damage} 点伤害！`, 'log-gain');
    
    // 敌人反击 (30% 概率)
    if (Math.random() < 0.3) {
        const enemyDmgRaw = currentEnemy.atk;
        // 受伤减伤模拟 (防御力)
        // 公式：敌人攻击力 - 我方防御力
        const finalDmg = Math.max(0, Math.floor(enemyDmgRaw - def));
        
        // 即使有防御，也至少受1点伤（或者如果def>atk则为0）
        // 这里的逻辑根据用户要求“人的攻击力不会被扣到负数”
        // 防御如果够高，反击伤害可以为0
        const actualDmg = Math.max(0, finalDmg);
        
        if (actualDmg > 0) {
            gameState.stats.hp -= actualDmg;
            addLog(`⚠️ ${currentEnemy.data.name} 反击了你！ -${actualDmg} HP`, 'log-damage');
        } else {
            addLog(`⚠️ ${currentEnemy.data.name} 试图反击，但被你的防御力完全抵挡！`, 'log-gain');
        }
        
        // 检查玩家死亡
        if (gameState.stats.hp <= 0) {
            playerDie();
            return;
        }
    }
    
    // 更新UI
    updateEnemyUI();
    updateUI(); // 更新血条
    
    if (currentEnemy.hp <= 0) {
        defeatEnemy();
    }
}
    
    if (currentEnemy.hp <= 0) {
        defeatEnemy();
    }
}

function playerDie() {
    addLog("你力竭倒下了！被部下抬回了地面修养...", 'log-damage');
    // 掉落一半金币
    const lostGold = Math.floor(gameState.resources.gold * 0.5);
    gameState.resources.gold -= lostGold;
    
    // 恢复状态
    gameState.stats.hp = gameState.stats.maxHp;
    currentEnemy = null;
    els.encounterArea.style.display = 'none';
    els.exploreControls.style.display = 'block';
    els.combatControls.style.display = 'none';
    updateUI();
}

function defeatEnemy() {
    // 基础掉落强化：保证掉落，深度加成
    const goldDrop = Math.floor(currentEnemy.data.loot * (1 + gameState.stats.depth * 0.8) + Math.random() * 20);
    // 灵魂石更容易掉落
    let soulDrop = Math.floor((gameState.stats.depth / 2) + Math.random() * 3);
    
    // 检查武器Debuff
    if (gameState.equipment.weapon.debuff && gameState.equipment.weapon.debuff.name === "脆弱") {
        soulDrop = 0;
    }
    
    gameState.resources.gold += goldDrop;
    gameState.resources.soul += soulDrop;
    
    let logMsg = `击败了 ${currentEnemy.data.name}！ 获得了 ${goldDrop} 金币和 ${soulDrop} 灵魂石。`;
    
    // 掉落道具逻辑
    if (currentEnemy.data.drop && Math.random() < currentEnemy.data.drop.chance) {
        const item = currentEnemy.data.drop.name;
        gameState.inventory.push(item);
        logMsg += ` 还获得了掉落物【${item}】！`;
    }
    
    // 武器掉落逻辑 (15% 概率掉落)
    if (Math.random() < 0.15) {
        const newWeapon = generateRandomWeapon();
        // 自动替换，或者放入背包（这里简化为自动替换更强的武器，如果较弱则换成金币）
        if (newWeapon.damage > gameState.equipment.weapon.damage) {
            logMsg += `\n✨怪物掉落了新武器【${newWeapon.name}】！替换了你的旧武器。`;
            gameState.equipment.weapon = newWeapon;
        } else {
            const scrapGold = Math.floor(newWeapon.damage * 2);
            logMsg += `\n怪物掉落了较弱的武器【${newWeapon.name}】，自动分解为 ${scrapGold} 金币。`;
            gameState.resources.gold += scrapGold;
        }
    }
    
    addLog(logMsg, 'log-loot');
    
    // 重置UI
    currentEnemy = null;
    els.encounterArea.style.display = 'none';
    els.exploreControls.style.display = 'block';
    els.combatControls.style.display = 'none';
    
    updateUI();
}

// 移除原有的锻造功能，改为怪物掉落时生成武器
function generateRandomWeapon() {
    // 随机获取前缀
    const roll = Math.random();
    // 概率受层数影响：深度越深，好武器概率越大
    const depthBonus = Math.min(0.5, gameState.stats.depth * 0.02);
    const finalRoll = roll + depthBonus;

    let prefixIndex = 0;
    if (finalRoll > 0.95) prefixIndex = 7; // 神级
    else if (finalRoll > 0.85) prefixIndex = 6; // 传奇
    else if (finalRoll > 0.70) prefixIndex = 5; // 卓越
    else if (finalRoll > 0.50) prefixIndex = 4; // 附魔
    else if (finalRoll > 0.30) prefixIndex = 3; // 精良
    else if (finalRoll > 0.10) prefixIndex = 2; // 锋利
    else prefixIndex = 1; // 普通
    
    // 生成随机 buff / debuff
    const hasBuff = Math.random() < 0.3; // 30% 概率有额外 buff
    const hasDebuff = Math.random() < 0.15; // 15% 概率有诅咒 debuff
    
    const possibleBuffs = [
        { name: "吸血", effect: "每次攻击回复10%伤害的生命值" },
        { name: "会心", effect: "20%概率造成双倍伤害" },
        { name: "轻盈", effect: "敌人反击概率降低10%" }
    ];
    
    const possibleDebuffs = [
        { name: "沉重", effect: "自身受到的反击伤害增加50%" },
        { name: "脆弱", effect: "战斗胜利后不再掉落灵魂石" },
        { name: "贪婪", effect: "每次攻击消耗1金币" }
    ];
    
    const prefix = weaponPrefixes[prefixIndex];
    const baseName = weaponNames[Math.floor(Math.random() * weaponNames.length)];
    
    // 计算伤害
    const damage = Math.floor((gameState.stats.depth * 5 + gameState.upgrades.atkLevel * 3) * prefix.damageMulti);
    
    let weaponName = `${prefix.name}${baseName}`;
    let weaponBuff = hasBuff ? possibleBuffs[Math.floor(Math.random() * possibleBuffs.length)] : null;
    let weaponDebuff = hasDebuff ? possibleDebuffs[Math.floor(Math.random() * possibleDebuffs.length)] : null;
    
    return {
        name: weaponName,
        damage: damage,
        rarity: prefix.rarity,
        prefix: prefix.name,
        buff: weaponBuff,
        debuff: weaponDebuff
    };
}

let selectedIngredients = []; // 新增全局变量记录选中的食材

// 更新UI显示
function updateUI() {
    // 资源显示
    els.gold.innerText = Math.floor(gameState.resources.gold);
    els.soul.innerText = Math.floor(gameState.resources.soul);
    
    // 产出显示
    const goldRate = gameState.workers.goblin * config.production.goblinGold;
    const soulRate = gameState.workers.cultist * config.production.cultistSoul;
    els.goldRate.innerText = goldRate;
    els.soulRate.innerText = soulRate;
    
    // 属性显示
    els.atk.innerText = gameState.stats.atk;
    els.def.innerText = gameState.stats.def;
    els.depth.innerText = gameState.stats.depth;
    
    // 玩家HP显示
    els.playerHp.innerText = Math.max(0, Math.floor(gameState.stats.hp));
    els.playerMaxHp.innerText = gameState.stats.maxHp;
    const hpPct = Math.max(0, (gameState.stats.hp / gameState.stats.maxHp) * 100);
    els.playerHpBar.style.width = `${hpPct}%`;
    if (hpPct < 30) els.playerHpBar.style.backgroundColor = '#e74c3c';
    else els.playerHpBar.style.backgroundColor = '#2ecc71';
    
    // 武器显示
    els.currentWeapon.innerText = gameState.equipment.weapon.name;
    // 根据稀有度变色
    const rarityColors = ["#999", "#2ecc71", "#3498db", "#9b59b6", "#f1c40f"];
    els.currentWeapon.style.color = rarityColors[gameState.equipment.weapon.rarity] || "#fff";
    els.weaponDesc.innerText = `攻击力 +${gameState.equipment.weapon.damage}`;
    
    // 更新背包显示 (支持选中)
    els.inventoryList.innerHTML = '';
    if (gameState.inventory.length === 0) {
        els.inventoryList.innerHTML = '<li class="rate-text">无</li>';
        selectedIngredients = [];
    } else {
        // 统计数量并显示
        const counts = {};
        gameState.inventory.forEach(item => {
            counts[item] = (counts[item] || 0) + 1;
        });
        
        // 过滤掉已经选中的食材（用于显示剩余可用数量）
        const selectedCounts = {};
        selectedIngredients.forEach(item => {
            selectedCounts[item] = (selectedCounts[item] || 0) + 1;
        });

        Object.keys(counts).forEach(item => {
            const availableCount = counts[item] - (selectedCounts[item] || 0);
            const totalCount = counts[item];
            
            const li = document.createElement('li');
            li.innerText = `${item} x${availableCount}/${totalCount}`;
            
            // 绑定点击事件，添加/移除食材
            li.onclick = () => {
                if (availableCount > 0) {
                    selectedIngredients.push(item);
                    updateUI();
                } else {
                    addLog(`[${item}] 数量不足！`, 'log-debuff');
                }
            };
            els.inventoryList.appendChild(li);
        });
        
        // 如果有选中的食材，单独列出它们并提供取消功能
        if (selectedIngredients.length > 0) {
            const hr = document.createElement('hr');
            els.inventoryList.appendChild(hr);
            
            const header = document.createElement('li');
            header.innerText = '🥘 已放入锅中的食材 (点击移出):';
            header.className = 'rate-text';
            els.inventoryList.appendChild(header);
            
            selectedIngredients.forEach((item, index) => {
                const li = document.createElement('li');
                li.innerText = item;
                li.className = 'selected';
                li.onclick = () => {
                    selectedIngredients.splice(index, 1);
                    updateUI();
                };
                els.inventoryList.appendChild(li);
            });
        }
    }
    
    els.atk = document.getElementById('atk');
    els.def = document.getElementById('def');
    
    // UI update
    els.atk.innerText = gameState.stats.atk;
    els.def.innerText = gameState.stats.def;
    
    const atkCost = getCost(config.costs.atkBase, config.costs.atkMulti, gameState.upgrades.atkLevel);
    els.costAtk.innerText = atkCost;
    if(els.btnAtk) els.btnAtk.disabled = gameState.resources.gold < atkCost;
    
    const defCost = getCost(config.costs.defBase, config.costs.defMulti, gameState.upgrades.defLevel);
    els.costDef.innerText = defCost;
    if(els.btnDef) els.btnDef.disabled = gameState.resources.gold < defCost;
    
    const hpCost = getCost(config.costs.hpBase, config.costs.hpMulti, gameState.upgrades.hpLevel);
    els.costHp.innerText = hpCost;
    if(els.btnHp) els.btnHp.disabled = gameState.resources.gold < hpCost;
    
    els.btnHeal.disabled = gameState.resources.gold < 100 || gameState.stats.hp >= gameState.stats.maxHp;
}

// 更新状态列表
function updateStatusUI() {
    els.statusList.innerHTML = '';
    if (gameState.buffs.length === 0) {
        els.statusList.innerHTML = '<li class="rate-text">无</li>';
    } else {
        gameState.buffs.forEach(buff => {
            const li = document.createElement('li');
            const color = buff.effect.value > 0 ? '#2ecc71' : '#e74c3c';
            li.style.color = color;
            li.innerText = `${buff.name} (${Math.ceil(buff.duration)}秒)`;
            els.statusList.appendChild(li);
        });
    }
}

// 探索动作
function explore() {
    // 如果正在战斗中，无法探索
    if (currentEnemy) {
        addLog("前方有怪物阻挡，先解决它！", 'log-debuff');
        return;
    }
    
    // 隐藏探索按钮，显示选择区域
    els.exploreControls.style.display = 'none';
    els.choiceArea.style.display = 'block';
    els.choiceContainer.innerHTML = ''; // 清空
    
    // 生成3个选项
    const options = [];
    
    // 选项1: 战斗 (高概率)
    options.push({
        label: "⚔️ 挑战怪物",
        type: 'enemy',
        weight: 60 // 60% 基础概率
    });
    
    // 选项2: 随机事件
    options.push({
        label: "❓ 探索随机事件",
        type: 'event',
        weight: 20 // 20% 基础概率
    });
    
    // 选项3: 搜索资源 (低概率但稳定收益)
    options.push({
        label: "💰 搜索宝藏",
        type: 'loot',
        weight: 20 // 20% 基础概率
    });
    
    // 随机打乱选项顺序 (可选，如果想让位置也随机)
    // options.sort(() => Math.random() - 0.5);
    
    // 生成按钮
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'shop-btn';
        btn.innerHTML = `<span>${opt.label}</span>`;
        
        btn.onclick = () => {
            // 隐藏选择区域，显示探索按钮
            els.choiceArea.style.display = 'none';
            els.exploreControls.style.display = 'block';
            
            // 执行对应逻辑
            if (opt.type === 'enemy') {
                spawnEnemy();
            } else if (opt.type === 'event') {
                triggerRandomEvent();
                // 事件后可能继续探索流程或停止，这里选择停止让玩家手动继续
            } else if (opt.type === 'loot') {
                // 获得金币
                const currentAtk = getTotalAtk();
                const goldGain = Math.max(1, Math.floor(
                    (config.explore.goldBase + currentAtk * 0.8) * // 搜索给的金币比探索多一点
                    Math.pow(config.explore.goldMulti, gameState.stats.depth - 1)
                ));
                
                // 随机性：90% 正常收益，10% 空手而归
                if (Math.random() < 0.9) {
                    gameState.resources.gold += goldGain;
                    addLog(`搜索了周围环境，发现了 ${goldGain} 金币！`, 'log-gain');
                } else {
                    addLog(`你仔细搜查了每个角落，但什么也没找到...`, 'log-debuff');
                }
                
                // 推进层数
                exploreCount++;
                if (exploreCount >= config.explore.depthThreshold) {
                    exploreCount = 0;
                    gameState.stats.depth++;
                    addLog(`你找到了通往更深处的楼梯，进入了深渊第 ${gameState.stats.depth} 层！`, 'log-upgrade');
                }
                updateUI();
            }
        };
        
        els.choiceContainer.appendChild(btn);
    });
    
    // 添加“取消”按钮
    const cancelBtn = document.createElement('button');
    cancelBtn.innerText = "取消 (返回)";
    cancelBtn.style.marginTop = "10px";
    cancelBtn.style.backgroundColor = "#444";
    cancelBtn.onclick = () => {
        els.choiceArea.style.display = 'none';
        els.exploreControls.style.display = 'block';
    };
    els.choiceContainer.appendChild(cancelBtn);
}

// 购买动作
function buyUpgrade(type) {
    if (type === 'atk') {
        const cost = getCost(config.costs.atkBase, config.costs.atkMulti, gameState.upgrades.atkLevel);
        if (gameState.resources.gold >= cost) {
            gameState.resources.gold -= cost;
            gameState.upgrades.atkLevel++;
            gameState.stats.atk++;
            addLog(`升级了攻击力！当前攻击力提升至 ${gameState.stats.atk}！`, 'log-upgrade');
        }
    } else if (type === 'def') {
        const cost = getCost(config.costs.defBase, config.costs.defMulti, gameState.upgrades.defLevel);
        if (gameState.resources.gold >= cost) {
            gameState.resources.gold -= cost;
            gameState.upgrades.defLevel++;
            gameState.stats.def++;
            addLog(`升级了防御力！当前防御力提升至 ${gameState.stats.def}！`, 'log-upgrade');
        }
    } else if (type === 'hp') {
        const cost = getCost(config.costs.hpBase, config.costs.hpMulti, gameState.upgrades.hpLevel);
        if (gameState.resources.gold >= cost) {
            gameState.resources.gold -= cost;
            gameState.upgrades.hpLevel++;
            gameState.stats.maxHp += 10;
            gameState.stats.hp += 10;
            addLog(`升级了最大HP！最大HP提升至 ${gameState.stats.maxHp}！`, 'log-upgrade');
        }
    }
    updateUI();
}

function healPlayer() {
    if (gameState.resources.gold >= 100 && gameState.stats.hp < gameState.stats.maxHp) {
        gameState.resources.gold -= 100;
        gameState.stats.hp = Math.min(gameState.stats.maxHp, gameState.stats.hp + Math.floor(gameState.stats.maxHp * 0.5));
        addLog(`喝下了治疗药水，感觉好多了。`, 'log-upgrade');
        updateUI();
    }
}

function saveGame() {
    gameState.lastSaveTime = Date.now();
    localStorage.setItem('dungeonIdleSave', JSON.stringify(gameState));
    addLog("游戏已自动保存。", 'log-event');
}

function loadGame() {
    const saved = localStorage.getItem('dungeonIdleSave');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // 合并保存的数据，防止新版本字段丢失
            gameState = { ...gameState, ...parsed };
            
            // 确保新字段存在
            if (!gameState.equipment) gameState.equipment = { weapon: { name: "新手木棍", damage: 0, rarity: 0, prefix: "普通的" } };
            if (!gameState.workers) gameState.workers = { goblin: 0, cultist: 0 }; // 虽然界面没了，但数据结构保留
            if (!selectedIngredients) selectedIngredients = []; // 确保烹饪食材选择被重置
            
            // 兼容旧存档的 power
            if (gameState.stats.power !== undefined) {
                gameState.stats.atk = gameState.stats.power;
                delete gameState.stats.power;
            }
            if (gameState.upgrades.powerLevel !== undefined) {
                gameState.upgrades.atkLevel = gameState.upgrades.powerLevel;
                delete gameState.upgrades.powerLevel;
            }
            if (gameState.stats.def === undefined) gameState.stats.def = 0;
            if (gameState.upgrades.defLevel === undefined) gameState.upgrades.defLevel = 0;
            if (gameState.upgrades.hpLevel === undefined) gameState.upgrades.hpLevel = 0;
            
            // 离线收益计算（已移除挂机产出逻辑，只保留体力或其他未来可能加的功能的时间计算）
            if (gameState.lastSaveTime) {
                // 原有的离线金币/灵魂石产出已移除
            }
            addLog("存档读取成功。", 'log-event');
        } catch (e) {
            console.error("存档读取失败", e);
            addLog("存档读取失败，开始新游戏。", 'log-debuff');
        }
    }
}

function resetGame() {
    if (confirm("确定要重置所有进度吗？此操作不可恢复！")) {
        localStorage.removeItem('dungeonIdleSave');
        location.reload();
    }
}

// 移除不需要的全局循环
function gameLoop() {
    // 处理buff倒计时
    const now = Date.now();
    gameState.buffs = gameState.buffs.filter(buff => {
        const elapsed = (now - buff.startTime) / 1000;
        return elapsed < buff.duration;
    });
    updateStatusUI();
}

// 烹饪系统逻辑
function cookItem() {
    if (selectedIngredients.length === 0) {
        addLog("你还没有往锅里放任何食材！", "log-debuff");
        return;
    }

    // 从背包中移除选中的食材
    selectedIngredients.forEach(ingredient => {
        const index = gameState.inventory.indexOf(ingredient);
        if (index > -1) {
            gameState.inventory.splice(index, 1);
        }
    });
    
    // 根据食材特性生成料理效果
    let recipeName = "杂烩汤";
    let basePowerBuff = 0;
    let baseDuration = 0;
    let hpHealAmt = 0;
    let isPoisonous = false;
    let desc = "味道...";
    let type = "buff";
    
    // 分析所有放入的食材
    selectedIngredients.forEach(ingredient => {
        if (ingredient.includes("毒") || ingredient.includes("粘液") || ingredient.includes("碎片") || ingredient.includes("生锈")) {
            isPoisonous = true;
            basePowerBuff -= 2;
            baseDuration += 10;
        } else if (ingredient.includes("肉") || ingredient.includes("腿") || ingredient.includes("翅膀") || ingredient.includes("掌")) {
            basePowerBuff += 3;
            baseDuration += 30;
            hpHealAmt += Math.floor(gameState.stats.maxHp * 0.15);
        } else if (ingredient.includes("龙") || ingredient.includes("核心") || ingredient.includes("心脏")) {
            basePowerBuff += 10;
            baseDuration += 60;
            hpHealAmt += gameState.stats.maxHp; // 龙肉大补
        } else if (ingredient.includes("史莱姆") || ingredient.includes("果冻")) {
            basePowerBuff += 2;
            baseDuration += 20;
            hpHealAmt += Math.floor(gameState.stats.maxHp * 0.05);
        } else {
            basePowerBuff += 1;
            baseDuration += 15;
            hpHealAmt += Math.floor(gameState.stats.maxHp * 0.02);
        }
    });
    
    // 组合食材名称
    const mainIngredient = selectedIngredients[0];
    const modifier = isPoisonous ? "可疑的" : (selectedIngredients.length > 2 ? "豪华" : "特制");
    
    if (isPoisonous) {
        recipeName = `${modifier}${mainIngredient}大乱炖`;
        type = "debuff";
        desc = "肚子剧烈疼痛，这根本不是人吃的！";
        // 如果剧毒，扣血
        gameState.stats.hp = Math.max(1, gameState.stats.hp - Math.floor(gameState.stats.maxHp * 0.2));
        basePowerBuff = Math.min(-1, basePowerBuff);
    } else {
        recipeName = `${modifier}${mainIngredient}拼盘`;
        desc = "不可思议的美味，感觉浑身充满了力量！";
        if (hpHealAmt > 0) {
            gameState.stats.hp = Math.min(gameState.stats.maxHp, gameState.stats.hp + hpHealAmt);
            desc += ` (恢复了 ${Math.floor(hpHealAmt)} HP)`;
        }
        basePowerBuff = Math.max(1, basePowerBuff); // 至少加1点
    }
    
    // 添加到烹饪日志
    const li = document.createElement('li');
    li.innerText = `使用了 [${selectedIngredients.join(', ')}] 制作了 [${recipeName}]`;
    els.cookingLog.insertBefore(li, els.cookingLog.firstChild);
    if (els.cookingLog.children.length > 5) {
        els.cookingLog.removeChild(els.cookingLog.lastChild);
    }
    
    addLog(`烹饪完毕！吃下了 ${recipeName}。${desc}`, type === 'buff' ? 'log-gain' : 'log-damage');
    
    // 添加Buff/Debuff
    addBuff(recipeName, baseDuration, { type: 'atk', value: basePowerBuff });
    
    // 清空选择
    selectedIngredients = [];
    updateUI();
}

// 绑定事件
if (els.btnExplore) els.btnExplore.addEventListener('click', explore);
if (els.btnAttack) els.btnAttack.addEventListener('click', attackEnemy);
if (els.btnAtk) els.btnAtk.addEventListener('click', () => buyUpgrade('atk'));
if (els.btnDef) els.btnDef.addEventListener('click', () => buyUpgrade('def'));
if (els.btnHp) els.btnHp.addEventListener('click', () => buyUpgrade('hp'));
if (els.btnHeal) els.btnHeal.addEventListener('click', healPlayer);
if (els.btnCook) els.btnCook.addEventListener('click', cookItem);
if (els.btnSave) els.btnSave.addEventListener('click', saveGame);
if (els.btnReset) els.btnReset.addEventListener('click', resetGame);

// 自动保存 (每30秒)
setInterval(saveGame, 30000);

// 初始化
window.onload = () => {
    loadGame();
    updateUI();
    updateStatusUI();
    // 每秒运行一次主循环
    gameLoopInterval = setInterval(gameLoop, 1000);
    // 初始校准
    gameState.lastSaveTime = Date.now();
};