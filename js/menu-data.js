/* Downtown Louisiana Tamale Shop: menu data.
   Source: printed menu flyer (Dec 2026). Prices to be confirmed by the owner.
   Later this file is replaced by a live fetch from the Base44 backend (same shape). */
window.DTLA = (() => {
  const SIDE_LIST = ['Southern Red Rice','Mac n Cheese','Candied Yams','Greens','Southern Pinto Beans','Potato Salad','Hand-cut Fries','White Rice','Chili'];
  const MEAT  = { name:'Meat', type:'one', req:true, choices:[{n:'Ground Beef'},{n:'Turkey'},{n:'Chicken (when available)'}] };
  const SPICE = { name:'Spice level', type:'one', req:true, choices:[{n:'Hot'},{n:'Mild'},{n:'Mixed'}] };
  const sides = (count, label) => ({ name: label || (count === 1 ? 'Choose your side' : `Choose ${count} sides`), type:'pick', count, req:true, choices: SIDE_LIST.map(n => ({n})) });
  const size = (...pairs) => ({ name:'Size', type:'one', req:true, choices: pairs.map(([n,p]) => ({n, p})) });
  const addons = (...pairs) => ({ name:'Add-ons', type:'many', choices: pairs.map(([n,p]) => ({n, p})) });

  // Order and grouping follow the printed flyer. img: real photos only (img/ or img/menu/); no img = logo placeholder.
  // box: 'feature' (tamales), 'gold' (flyer's orange boxes). cols: lunch specials price columns.
  const categories = [
    { id:'tamales', name:'Southern Style Hot Tamales', short:'Hot Tamales', box:'feature', note:'Sold in bundles of 3. Choose your meat: ground beef, turkey or chicken. Choose your spice level: hot, mild or mixed.', items:[
      { id:'tam', name:'Southern Style Hot Tamales', desc:'Our 1968 family recipe, hand rolled. Bundles of 3.', price:12, img:'tamales-hero.jpg', sig:true,
        groups:[ size(['3 tamales',12],['6 tamales',18],['9 tamales',27],['12 tamales (dozen)',36]), MEAT, SPICE ] },
      { id:'combo1', name:'Hot Tamale Combo · 1 side', desc:'3 tamales and 1 side.', price:15, img:'menu/tamale-combo.jpg', groups:[MEAT, SPICE, sides(1)] },
      { id:'combo2', name:'Hot Tamale Combo · 2 sides', desc:'3 tamales and 2 sides.', price:20, img:'menu/tamale-combo.jpg', groups:[MEAT, SPICE, sides(2)] },
    ]},
    { id:'bowls', name:'Tamale Bowls', note:'Three tamales, smothered and topped.', items:[
      { id:'bowl-s', name:'Southern Tamale Bowl', desc:'3 tamales topped with our beans, rice and cheese.', price:15, img:'southern-bowl.jpg', groups:[MEAT, SPICE] },
      { id:'bowl-l', name:'Loaded Tamale Bowl', desc:'The way Mrs. Craney likes them! Chili, Tapatío Doritos, diced onions and avocado.', price:18, img:'loaded-bowl.jpg', sig:true, groups:[MEAT, SPICE] },
      { id:'bowl-c', name:'Chili Tamale Bowl', desc:'3 tamales topped with our all-meat chili.', price:15, img:'chili-bowl.jpg', groups:[MEAT, SPICE] },
      { id:'bowl-b', name:'Build Your Own Tamale Bowl', desc:'Includes 2 toppings: rice, beans, chili, cheese, avocado, onions or Tapatío Doritos. Extra toppings priced at pickup.', price:15, plus:true, groups:[MEAT, SPICE,
        { name:'Choose 2 toppings', type:'pick', count:2, req:true, choices:['Rice','Beans','Chili','Cheese','Avocado','Onions','Tapatío Doritos'].map(n=>({n})) }] },
    ]},
    { id:'meals', name:'Individual Meals', note:'Crispy catfish, wings, croquettes and more.', items:[
      { id:'wings8', name:'8 Crispy Wings + 1 Side', desc:'Extra side $5 (excludes chili).', price:18, img:'menu/wings-greens.jpg', groups:[sides(1), addons(['Extra side (not chili)',5])] },
      { id:'wings10', name:'10-pc Hot Wings', desc:'Red Hot Buffalo wings with fries. Add 5 extra wings $7.50.', price:18, img:'wings-mac.jpg', groups:[addons(['5 extra wings',7.5])] },
      { id:'spag', name:'Spaghetti', desc:'From-scratch sauce.', price:15, img:'menu/spaghetti.jpg', groups:[size(['Regular',15],['Large',25])] },
      { id:'cat4', name:'4-pc Catfish Dinner + 2 Sides', desc:'Crispy cornmeal-fried catfish. Add 2 pcs catfish $6.', price:22, sig:true, groups:[sides(2), addons(['2 more pcs catfish',6])] },
      { id:'catspag', name:'2-pc Catfish and Spaghetti', desc:'With our from-scratch sauce. Add 2 pcs catfish $6.', price:20, groups:[addons(['2 more pcs catfish',6])] },
      { id:'catsnack', name:'Catfish Snack', desc:'4-pc catfish and hand-cut fries. 2 extra pcs $6.', price:18, img:'menu/catfish-fries.jpg', groups:[addons(['2 more pcs catfish',6])] },
      { id:'cat2', name:'2-pc Catfish and 1 Side', price:15, groups:[sides(1)] },
      { id:'sc3', name:'3 Salmon Croquettes', desc:'Comes with rice. Extra croquette $3, red rice +$1.', price:15, img:'salmon-croquettes.jpg', groups:[addons(['Extra croquette',3],['Make it red rice',1])] },
      { id:'sc2', name:'Salmon Croquettes with 2 Sides', desc:'3 croquettes and 2 sides. Extra croquette $3.', price:20, img:'salmon-croquettes.jpg', groups:[sides(2), addons(['Extra croquette',3])] },
    ]},
    { id:'sandwiches', name:'Sandwiches', note:'Served with fries unless noted.', items:[
      { id:'country', name:'Country Boy', desc:'Our salmon croquette "Po’ Boy": tomato, onion, house relish and lettuce. With fries.', price:15 },
      { id:'hotlink', name:'Beef Hot Link Sandwich', desc:'With or without BBQ sauce. One side.', price:15, groups:[{name:'BBQ sauce', type:'one', req:true, choices:[{n:'With BBQ'},{n:'No BBQ'}]}, sides(1)] },
      { id:'buffalo', name:'Buffalo Chicken Sandwich', desc:'Hot chicken fingers, lettuce, tomato, onion and ranch or blue cheese. With fries.', price:15, groups:[{name:'Dressing', type:'one', req:true, choices:[{n:'Ranch'},{n:'Blue cheese'}]}] },
      { id:'filet', name:'Fillet O’ Catfish', desc:'Catfish with cheese and house tartar. With fries.', price:15 },
      { id:'shrimpb', name:'Shrimp Burger', desc:'Chicken-fried colossal shrimp, lettuce, tomato, onion and house tartar on a buttered bun. Fries.', price:18 },
    ]},
    { id:'bites', name:'Small Bites', items:[
      { id:'b-moz', name:'Mozzarella Sticks', desc:'6 sticks with our spaghetti sauce or ranch. Try them smothered! +$2', price:9, img:'fried-plate.png', groups:[{name:'Dip', type:'one', req:true, choices:[{n:'Spaghetti sauce'},{n:'Ranch'}]}, addons(['Smothered',2])] },
      { id:'b-rings', name:'Onion Rings', desc:'Crispy battered onion rings.', price:7 },
      { id:'b-gumbo', name:'Cup of Gumbo', desc:'8 oz chicken and sausage gumbo with a scoop of rice. No shrimp, no subs.', price:7, img:'gumbo.jpg' },
      { id:'b-salad', name:'Side Salad', desc:'Tomato, cheese and croutons.', price:7 },
    ]},
    { id:'family', name:'Family Meals', note:'Half size comes with two 16 oz sides; full size with two 32 oz sides.', items:[
      { id:'fsav', name:'Savory Hot Tamale Family Meal', desc:'1 dozen tamales, 32 oz rice, 32 oz beans and 4 sodas.', price:55, img:'tamales-pair.jpg', groups:[MEAT, SPICE] },
      { id:'fsweet', name:'Sweet Hot Tamale Family Meal', desc:'1 dozen tamales, 4 slices of cake and 4 sodas.', price:55, img:'tamale-foil.jpg', groups:[MEAT, SPICE] },
      { id:'fwings', name:'Fried Chicken Wings + 2 Sides', desc:'Choose from the sides of the day. 15 pcs or 30 pcs.', price:35, img:'wings-mac.jpg', groups:[size(['15 pcs',35],['30 pcs',55]), sides(2)] },
      { id:'fcat', name:'Catfish Dinner + 2 Sides', desc:'Crispy fried catfish and your choice of 2 sides. 8 pcs or 16 pcs.', price:45, img:'menu/catfish-pan.jpg', groups:[size(['8 pcs',45],['16 pcs',75]), sides(2)] },
    ]},
    { id:'sides', name:'Sides', compact:true, note:'4 oz "mini" / 8 oz / 16 oz. Based on availability.', items:[
      { id:'s-chili', name:'Chili', price:4, groups:[size(['4 oz mini',4],['8 oz',7],['16 oz',14])] },
      { id:'s-beans', name:'Southern Pinto Beans', price:3, groups:[size(['4 oz mini',3],['8 oz',5],['16 oz',10])] },
      { id:'s-fries', name:'Hand-cut Fries', price:5, img:'menu/fries.jpg' },
      { id:'s-potato', name:'Potato Salad', price:3, img:'potato-salad.jpg', groups:[size(['4 oz mini',3],['8 oz',5],['16 oz',10])] },
      { id:'s-greens', name:'Greens', price:4, img:'menu/greens.jpg', groups:[size(['4 oz mini',4],['8 oz',6],['16 oz',12])] },
      { id:'s-yams', name:'Candied Yams', price:4, img:'menu/yams.jpg', groups:[size(['4 oz mini',4],['8 oz',6],['16 oz',12])] },
      { id:'s-mac', name:'Mac n Cheese', price:4, img:'menu/mac.jpg', groups:[size(['4 oz mini',4],['8 oz',6],['16 oz',12])] },
      { id:'s-rings', name:'Onion Rings', price:7 },
      { id:'s-white', name:'White Rice', price:3 },
      { id:'s-rr', name:'Southern Red Rice', price:3, img:'red-rice.jpg', groups:[size(['4 oz mini',3],['8 oz',5],['16 oz',10])] },
      { id:'s-corn', name:'Cornbread', price:1 },
      { id:'s-bread', name:'Slice Bread (2 pc)', price:0.75 },
      { id:'s-jal', name:'Pickled Jalapeños', price:0.75 },
      { id:'s-tartar', name:'House Tartar Sauce', desc:'2 oz or 6 oz.', price:0.75, groups:[size(['2 oz',0.75],['6 oz',2])] },
    ]},
    { id:'soups', name:'Soup & Salads', items:[
      { id:'gumbo', name:'Gumbo', desc:'Chicken, sausage and shrimp, served with rice. Regular or large.', price:15, img:'gumbo.jpg', sig:true, groups:[size(['Regular',15],['Large',28])] },
      { id:'7layer', name:'7 Layer Salad', desc:'Lettuce, tomato, red onion, cucumber, eggs, cheese and croutons! Add 2 chicken fingers $5 or 4 colossal shrimp $12.', price:13, img:'seven-layer-salad.jpg', groups:[addons(['2 chicken fingers',5],['4 colossal shrimp',12])] },
      { id:'caesar', name:'Caesar Salad', desc:'Add 2 chicken fingers $5 or 4 colossal shrimp $12.', price:10, groups:[addons(['2 chicken fingers',5],['4 colossal shrimp',12])] },
    ]},
    { id:'new', name:'New Items', items:[
      { id:'shrimp', name:'Colossal Fried Shrimp', desc:'Chicken fried, cornmeal batter, or both +$1. 4 extra shrimp $12 · add 2-pc fried fish $6.', price:18, groups:[{name:'Batter', type:'one', req:true, choices:[{n:'Chicken fried'},{n:'Cornmeal'},{n:'Both',p:1}]}, addons(['4 extra shrimp',12],['2-pc fried fish',6])] },
      { id:'hw1', name:'Hot Wings and 1 Side', desc:'10 hot wings and 1 side. Extra side +$5.', price:22, img:'wings-mac.jpg', groups:[sides(1), addons(['Extra side',5])] },
      { id:'super', name:'Super Snack', desc:'6-pc catfish, 4-pc bread and XL hand-cut fries.', price:29, img:'menu/catfish-fries.jpg' },
      { id:'cf1', name:'Chicken Fingers and 1 Side', desc:'4 fingers, hot or plain, served with 1 side. Extra side +$5.', price:20, groups:[{name:'Style', type:'one', req:true, choices:[{n:'Hot'},{n:'Plain'}]}, sides(1), addons(['Extra side',5])] },
    ]},
    { id:'buckets', name:'Buckets & Stacks', box:'gold', note:'Limited · Family style · No substitutions.', items:[
      { id:'viral', name:'Viral Trio Bucket', desc:'8-pc catfish, 12 colossal fried shrimp, 8 wings. 3 large sides and 3 mini desserts.', price:95, nosub:true, sig:true, groups:[sides(3,'Choose 3 large sides')] },
      { id:'bigeasy', name:'Big Easy Seafood Bucket', desc:'10-pc catfish and 18 colossal fried shrimp. 3 large sides and 3 mini desserts. Add 6 salmon croquettes +$15.', price:105, nosub:true, groups:[sides(3,'Choose 3 large sides'), addons(['6 salmon croquettes',15])] },
      { id:'fishfry', name:'Southern Fish Fry Bucket', desc:'12 wings, 6 fried catfish, large onion rings. 3 large sides and 3 mini desserts.', price:80, nosub:true, groups:[sides(3,'Choose 3 large sides')] },
      { id:'bsides', name:'Bucket of Sides', desc:'Bucket of hand-cut fries, mozzarella sticks and onion rings.', price:27, nosub:true },
    ]},
    { id:'lunch', name:'Lunch Specials', box:'gold', cols:true, lunch:true, note:'11 AM–3 PM only. +$3 after special hours.', items:[
      { id:'l1', name:'2-pc Chicken Fingers with Fries', price:9.99, lunch:true },
      { id:'l2', name:'Chili Cheese Nachos', price:9.99, lunch:true },
      { id:'l3', name:'Chili Cheese Fries', price:9.99, lunch:true },
      { id:'l4', name:'Filet o’ Catfish', price:9.99, lunch:true },
      { id:'l5', name:'Large Chili Cheese Fries', price:14.99, lunch:true },
      { id:'l6', name:'4 Chicken Fingers', price:14.99, lunch:true },
      { id:'l7', name:'3-pc Catfish, 2-pc Bread and Fries', price:14.99, lunch:true },
      { id:'l8', name:'5-pc Wings, 2-pc Bread and Fries', price:14.99, lunch:true },
    ]},
    { id:'desserts', name:'Desserts', note:'Limited quantities. Slice $6.50 or whole cake $55.', items:['Banana Pudding Cake','Butterfinger Cake','Strawberry Cake','Lemon Glazed Cake'].map((n,i)=>({
      id:'cake'+i, name:n, price:6.5, img: i===0 ? 'banana-pudding-closeup.jpg' : undefined, sig: i===0, groups:[size(['Slice',6.5],['Whole cake',55])] })) },
    { id:'drinks', name:'Drinks', items:[
      { id:'d-water', name:'Bottled Water', price:2 },
      { id:'d-soda', name:'Can Soda', price:2.5 },
      { id:'d-kool', name:'Kool-Aid', price:5, img:'koolaid.png' },
    ]},
  ];

  return {
    categories,
    hours: { 0:[11,16], 1:null, 2:[11,18], 3:[11,18], 4:[11,18], 5:[11,18], 6:[11,18] }, // Sun..Sat (flyer)
    phone: '(702) 623-6696', phoneHref: 'tel:+17026236696',
    address: '2256 Losee Rd, Suite E, North Las Vegas, NV 89030',
    mapUrl: 'https://maps.google.com/?q=Downtown+Louisiana+Tamale+Shop+2256+Losee+Rd+North+Las+Vegas',
  };
})();
