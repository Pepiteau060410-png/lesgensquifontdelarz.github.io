/* =====================================================================
   COSMETIQUES : boutique n°3 du Grand Marche + extension du styliste
   - Achats en Gertrudecoins (localStorage["yyGertrudeCoin"])
   - Objets possedes : localStorage["yyCosmetics"] ; style equipe : localStorage["yyMpProfile"]
   - Les modeles gratuits (styliste) restent ; ceux-ci s'y ajoutent (indices a la suite)
   API : window.__yyCosm
   ===================================================================== */
(function () {
  "use strict";
  var COSM = {"hats":[{"n":"Chapeau de cowboy","p":12,"b":[[0.95,0.05,0.95,0,2.095,0,"#8a5a31",0],[0.5,0.28,0.5,0,2.26,0,"#7a4a25",0],[0.52,0.06,0.52,0,2.15,0,"#2b1d14",0]]},{"n":"Chapeau de sorcier","p":28,"b":[[0.8,0.06,0.8,0,2.1,0,"#4a2a8a",0],[0.55,0.2,0.55,0,2.23,0,"#5a34a8",0],[0.4,0.2,0.4,0,2.43,0,"#5a34a8",0],[0.26,0.2,0.26,0,2.63,0,"#5a34a8",0],[0.12,0.18,0.12,0.04,2.82,0,"#5a34a8",0],[0.07,0.07,0.02,0,2.225,-0.28,"#ffe600",0],[0.05,0.05,0.02,0.1,2.395,-0.2,"#ffe600",0]]},{"n":"Toque de chef","p":10,"b":[[0.52,0.12,0.52,0,2.13,0,"#ffffff",0],[0.66,0.3,0.66,0,2.34,0,"#f4f4f4",0]]},{"n":"Casque viking","p":24,"b":[[0.62,0.22,0.62,0,2.16,0,"#9a9aa8",0],[0.64,0.05,0.64,0,2.155,0,"#c0c0cc",0],[0.1,0.14,0.1,-0.36,2.18,0,"#f4efe3",0],[0.09,0.2,0.09,-0.42,2.35,0,"#f4efe3",0.3],[0.1,0.14,0.1,0.36,2.18,0,"#f4efe3",0],[0.09,0.2,0.09,0.42,2.35,0,"#f4efe3",-0.3]]},{"n":"Casque de chevalier","p":30,"b":[[0.64,0.3,0.64,0,2.18,0,"#b8b8c8",0],[0.06,0.3,0.04,0,1.93,-0.33,"#9a9aa8",0],[0.1,0.14,0.3,0,2.4,0.04,"#d9362b",0],[0.1,0.1,0.5,0,2.32,0.1,"#d9362b",0]]},{"n":"Tricorne de pirate","p":22,"b":[[0.9,0.08,0.7,0,2.11,0,"#1a1a1a",0],[0.5,0.2,0.5,0,2.25,0,"#1a1a1a",0],[0.12,0.1,0.02,0,2.26,-0.26,"#ffffff",0],[0.2,0.18,0.7,-0.4,2.2,0,"#1a1a1a",0],[0.2,0.18,0.7,0.4,2.2,0,"#1a1a1a",0]]},{"n":"Béret rouge","p":9,"b":[[0.7,0.1,0.7,0.05,2.12,0,"#c0392b",0],[0.5,0.06,0.5,0.05,2.2,0,"#c0392b",0],[0.06,0.1,0.06,0.05,2.28,0,"#8a1c1c",0]]},{"n":"Chapeau de paille","p":11,"b":[[1.0,0.04,1.0,0,2.09,0,"#e8c870",0],[0.55,0.22,0.55,0,2.22,0,"#f2d890",0],[0.57,0.06,0.57,0,2.14,0,"#d9362b",0]]},{"n":"Casque de mineur","p":14,"b":[[0.64,0.2,0.64,0,2.15,0,"#f2c030",0],[0.66,0.05,0.66,0,2.075,0,"#d9a010",0],[0.14,0.12,0.1,0,2.17,-0.34,"#ffffaa",0]]},{"n":"Chapeau de fête","p":8,"b":[[0.4,0.12,0.4,0,2.13,0,"#ff4ac8",0],[0.3,0.12,0.3,0,2.25,0,"#4ab0ff",0],[0.2,0.12,0.2,0,2.37,0,"#ff4ac8",0],[0.1,0.12,0.1,0,2.49,0,"#ffe600",0],[0.14,0.14,0.14,0,2.62,0,"#ffffff",0]]},{"n":"Couronne de fleurs","p":16,"b":[[0.1,0.1,0.1,-0.25,2.12,-0.3,"#ff6ac8",0],[0.1,0.1,0.1,-0.25,2.12,0.3,"#ffe600",0],[0.1,0.1,0.1,0,2.12,-0.3,"#ffe600",0],[0.1,0.1,0.1,0,2.12,0.3,"#ff4a5a",0],[0.1,0.1,0.1,0.25,2.12,-0.3,"#ff4a5a",0],[0.1,0.1,0.1,0.25,2.12,0.3,"#ffffff",0],[0.1,0.1,0.1,-0.3,2.12,-0.15,"#ff4a5a",0],[0.1,0.1,0.1,0.3,2.12,-0.15,"#ff6ac8",0],[0.1,0.1,0.1,-0.3,2.12,0.15,"#ffffff",0],[0.1,0.1,0.1,0.3,2.12,0.15,"#ffe600",0],[0.55,0.04,0.55,0,2.07,0,"#3a8a3a",0]]},{"n":"Halo d'ange","p":26,"b":[[0.8,0.04,0.08,0,2.37,-0.4,"#ffe600",0],[0.8,0.04,0.08,0,2.37,0.4,"#ffe600",0],[0.08,0.04,0.8,-0.4,2.37,0,"#ffe600",0],[0.08,0.04,0.8,0.4,2.37,0,"#ffe600",0]]},{"n":"Cornes de diable","p":18,"b":[[0.1,0.3,0.1,-0.2,2.22,0,"#d9362b",0.25],[0.07,0.14,0.07,-0.29,2.42,0,"#8a1c1c",0.4],[0.1,0.3,0.1,0.2,2.22,0,"#d9362b",-0.25],[0.07,0.14,0.07,0.29,2.42,0,"#8a1c1c",-0.4]]},{"n":"Oreilles de chat","p":13,"b":[[0.18,0.22,0.08,-0.2,2.18,0,"#2b2b3a",0],[0.1,0.12,0.04,-0.2,2.15,-0.03,"#ff9ac8",0],[0.18,0.22,0.08,0.2,2.18,0,"#2b2b3a",0],[0.1,0.12,0.04,0.2,2.15,-0.03,"#ff9ac8",0]]},{"n":"Oreilles de lapin","p":15,"b":[[0.12,0.5,0.08,-0.15,2.32,0,"#ffffff",0],[0.06,0.4,0.04,-0.15,2.3,-0.03,"#ffb0c8",0],[0.12,0.5,0.08,0.15,2.32,0,"#ffffff",0],[0.06,0.4,0.04,0.15,2.3,-0.03,"#ffb0c8",0]]},{"n":"Pot de fleur","p":14,"b":[[0.4,0.22,0.4,0,2.18,0,"#b4602f",0],[0.46,0.06,0.46,0,2.3,0,"#c8703a",0],[0.34,0.04,0.34,0,2.35,0,"#4a2f1a",0],[0.04,0.2,0.04,0,2.45,0,"#3a8a3a",0],[0.22,0.04,0.22,0,2.57,0,"#ff6ac8",0],[0.08,0.06,0.08,0,2.58,0,"#ffe600",0]]},{"n":"Canard sur la tête","p":20,"b":[[0.4,0.2,0.5,0,2.17,0,"#f2d030",0],[0.2,0.2,0.2,0,2.37,-0.15,"#f2d030",0],[0.14,0.06,0.12,0,2.34,-0.3,"#f08a20",0],[0.04,0.04,0.02,-0.06,2.39,-0.25,"#000000",0],[0.04,0.04,0.02,0.06,2.39,-0.25,"#000000",0],[0.1,0.12,0.1,0,2.28,0.28,"#f2d030",0]]},{"n":"Antennes extraterrestres","p":12,"b":[[0.04,0.3,0.04,-0.15,2.22,0,"#3a8a3a",0],[0.12,0.12,0.12,-0.15,2.43,0,"#7affb0",0],[0.04,0.3,0.04,0.15,2.22,0,"#3a8a3a",0],[0.12,0.12,0.12,0.15,2.43,0,"#7affb0",0]]},{"n":"Couronne de cristal","p":34,"b":[[0.6,0.06,0.6,0,2.1,0,"#9fe6ff",0],[0.1,0.25,0.1,-0.24,2.255,-0.24,"#cfeaff",0],[0.1,0.25,0.1,0.24,2.255,-0.24,"#cfeaff",0],[0.1,0.25,0.1,-0.24,2.255,0.24,"#cfeaff",0],[0.1,0.25,0.1,0.24,2.255,0.24,"#cfeaff",0],[0.12,0.38,0.12,0,2.32,0,"#e8fbff",0]]},{"n":"Antenne de robot","p":17,"b":[[0.6,0.18,0.6,0,2.16,0,"#9a9aa8",0],[0.04,0.25,0.04,0,2.375,0,"#c0c0cc",0],[0.1,0.1,0.1,0,2.55,0,"#ff3a3a",0]]},{"n":"Cookie géant","p":25,"b":[[0.7,0.14,0.7,0,2.14,0,"#c4965a",0],[0.62,0.1,0.62,0,2.26,0,"#b88548",0],[0.1,0.05,0.1,-0.18,2.325,-0.1,"#4a2f1a",0],[0.1,0.05,0.1,0.15,2.325,-0.2,"#4a2f1a",0],[0.1,0.05,0.1,0.05,2.325,0.15,"#4a2f1a",0],[0.1,0.05,0.1,-0.2,2.325,0.2,"#4a2f1a",0],[0.1,0.05,0.1,0.22,2.325,0.12,"#4a2f1a",0],[0.1,0.05,0.1,0,2.325,-0.02,"#4a2f1a",0]]},{"n":"Bonnet du Père Noël","p":15,"b":[[0.6,0.1,0.6,0,2.12,0,"#ffffff",0],[0.5,0.2,0.5,0,2.27,0,"#d9362b",0],[0.36,0.2,0.36,0.05,2.47,0,"#d9362b",0],[0.22,0.14,0.22,0.18,2.62,0,"#d9362b",0],[0.14,0.14,0.14,0.26,2.54,0,"#ffffff",0]]},{"n":"Corne de licorne","p":32,"b":[[0.12,0.14,0.12,0,2.14,-0.1,"#ffd24a",0],[0.09,0.14,0.09,0,2.28,-0.1,"#ffe680",0],[0.06,0.12,0.06,0,2.41,-0.1,"#fff2b0",0],[0.5,0.1,0.1,0,2.12,0.15,"#ff6ac8",0],[0.4,0.1,0.1,0,2.22,0.25,"#b06aff",0],[0.3,0.1,0.1,0,2.32,0.3,"#4ab0ff",0],[0.1,0.14,0.08,-0.22,2.14,0,"#ffffff",0],[0.1,0.14,0.08,0.22,2.14,0,"#ffffff",0]]},{"n":"Bonnet de laine","p":7,"b":[[0.6,0.28,0.6,0,2.16,0,"#3aa86a",0],[0.62,0.1,0.62,0,2.07,0,"#ffffff",0],[0.14,0.14,0.14,0,2.37,0,"#ffffff",0]]},{"n":"Couronne impériale","p":60,"b":[[0.66,0.14,0.66,0,2.14,0,"#ffd24a",0],[0.66,0.04,0.66,0,2.19,0,"#e8a010",0],[0.1,0.22,0.1,-0.28,2.32,-0.28,"#ffd24a",0],[0.1,0.22,0.1,0,2.32,-0.28,"#ffd24a",0],[0.1,0.22,0.1,0.28,2.32,-0.28,"#ffd24a",0],[0.1,0.22,0.1,-0.28,2.32,0.28,"#ffd24a",0],[0.1,0.22,0.1,0,2.32,0.28,"#ffd24a",0],[0.1,0.22,0.1,0.28,2.32,0.28,"#ffd24a",0],[0.1,0.22,0.1,-0.28,2.32,0,"#ffd24a",0],[0.1,0.22,0.1,0.28,2.32,0,"#ffd24a",0],[0.08,0.08,0.02,-0.15,2.14,-0.33,"#ff2a5a",0],[0.08,0.08,0.02,0.15,2.14,-0.33,"#2a6aff",0],[0.1,0.1,0.02,0,2.15,-0.33,"#2aff7a",0]]},{"n":"Bandeau de ninja","p":9,"b":[[0.6,0.1,0.6,0,1.98,0,"#d9362b",0],[0.08,0.3,0.05,0.1,1.8,0.33,"#d9362b",0],[0.08,0.26,0.05,-0.1,1.73,0.33,"#d9362b",0]]},{"n":"Chapeau melon","p":13,"b":[[0.8,0.05,0.8,0,2.095,0,"#1a1a1a",0],[0.5,0.26,0.5,0,2.25,0,"#2a2a2a",0],[0.52,0.06,0.52,0,2.15,0,"#d9362b",0]]}],"glasses":[{"n":"Lunettes rondes","p":6,"b":[[0.16,0.16,0.02,-0.12,1.85,-0.365,"#1a1a1a",0],[0.1,0.1,0.02,-0.12,1.85,-0.375,"#cfeaff",0],[0.02,0.02,0.5,-0.28,1.86,-0.1,"#1a1a1a",0],[0.16,0.16,0.02,0.12,1.85,-0.365,"#1a1a1a",0],[0.1,0.1,0.02,0.12,1.85,-0.375,"#cfeaff",0],[0.02,0.02,0.5,0.28,1.86,-0.1,"#1a1a1a",0],[0.1,0.03,0.02,0,1.895,-0.365,"#1a1a1a",0]]},{"n":"Lunettes de soleil","p":8,"b":[[0.2,0.12,0.02,-0.12,1.85,-0.365,"#000000",0],[0.02,0.03,0.5,-0.28,1.885,-0.1,"#000000",0],[0.2,0.12,0.02,0.12,1.85,-0.365,"#000000",0],[0.02,0.03,0.5,0.28,1.885,-0.1,"#000000",0],[0.08,0.04,0.02,0,1.9,-0.365,"#000000",0]]},{"n":"Lunettes cœur","p":10,"b":[[0.2,0.1,0.02,-0.12,1.87,-0.365,"#ff4a9a",0],[0.12,0.06,0.02,-0.12,1.8,-0.365,"#ff4a9a",0],[0.05,0.05,0.02,-0.12,1.765,-0.365,"#ff4a9a",0],[0.2,0.1,0.02,0.12,1.87,-0.365,"#ff4a9a",0],[0.12,0.06,0.02,0.12,1.8,-0.365,"#ff4a9a",0],[0.05,0.05,0.02,0.12,1.765,-0.365,"#ff4a9a",0],[0.06,0.03,0.02,0,1.895,-0.365,"#ff4a9a",0]]},{"n":"Lunettes 3D","p":9,"b":[[0.5,0.14,0.02,0,1.85,-0.355,"#f4efe3",0],[0.18,0.1,0.02,-0.12,1.85,-0.365,"#ff2a2a",0],[0.18,0.1,0.02,0.12,1.85,-0.365,"#2a6aff",0]]},{"n":"Monocle doré","p":14,"b":[[0.17,0.02,0.02,0.12,1.96,-0.365,"#ffd24a",0],[0.17,0.02,0.02,0.12,1.78,-0.365,"#ffd24a",0],[0.02,0.2,0.02,0.2,1.87,-0.365,"#ffd24a",0],[0.02,0.2,0.02,0.04,1.87,-0.365,"#ffd24a",0],[0.02,0.3,0.02,0.2,1.65,-0.365,"#ffd24a",0]]},{"n":"Masque de héros","p":16,"b":[[0.58,0.16,0.02,0,1.85,-0.355,"#2a5aff",0],[0.14,0.08,0.02,-0.12,1.85,-0.365,"#ffffff",0],[0.14,0.08,0.02,0.12,1.85,-0.365,"#ffffff",0],[0.12,0.08,0.02,0.3,1.82,-0.3,"#2a5aff",0]]},{"n":"Cache-œil de pirate","p":7,"b":[[0.17,0.15,0.02,0.12,1.845,-0.365,"#1a1a1a",0],[0.6,0.03,0.02,0,1.945,-0.345,"#1a1a1a",0],[0.6,0.03,0.58,0,1.985,0,"#1a1a1a",0]]},{"n":"Lunettes de piscine","p":8,"b":[[0.2,0.14,0.05,-0.12,1.85,-0.365,"#7affea",0],[0.2,0.14,0.05,0.12,1.85,-0.365,"#7affea",0],[0.58,0.04,0.58,0,1.92,0,"#2a8aaa",0]]},{"n":"Nez de Groucho","p":15,"b":[[0.1,0.16,0.1,0,1.78,-0.38,"#e8b898",0],[0.3,0.08,0.04,0,1.72,-0.36,"#2b1d14",0],[0.18,0.12,0.02,-0.12,1.86,-0.365,"#1a1a1a",0],[0.14,0.08,0.02,-0.12,1.86,-0.375,"#cfeaff",0],[0.18,0.12,0.02,0.12,1.86,-0.365,"#1a1a1a",0],[0.14,0.08,0.02,0.12,1.86,-0.375,"#cfeaff",0]]},{"n":"Visière cyber","p":24,"b":[[0.54,0.14,0.03,0,1.85,-0.355,"#1a1a2a",0],[0.46,0.07,0.03,0,1.835,-0.365,"#00f0ff",0]]},{"n":"Masque de ninja","p":11,"b":[[0.6,0.2,0.74,0,1.87,0,"#1a1a2a",0],[0.4,0.06,0.02,0,1.85,-0.375,"#f0c8a0",0],[0.08,0.08,0.02,-0.1,1.86,-0.38,"#000000",0],[0.08,0.08,0.02,0.1,1.86,-0.38,"#000000",0]]},{"n":"Barbe du Père Noël","p":18,"b":[[0.5,0.3,0.12,0,1.55,-0.3,"#ffffff",0],[0.4,0.2,0.1,0,1.35,-0.3,"#f4f4f4",0],[0.4,0.08,0.06,0,1.72,-0.36,"#ffffff",0]]},{"n":"Moustache fine","p":5,"b":[[0.34,0.05,0.03,0,1.705,-0.36,"#2b1d14",0],[0.05,0.06,0.03,-0.19,1.73,-0.36,"#2b1d14",0],[0.05,0.06,0.03,0.19,1.73,-0.36,"#2b1d14",0]]},{"n":"Nez de clown","p":6,"b":[[0.12,0.12,0.12,0,1.76,-0.38,"#ff2a2a",0],[0.1,0.1,0.02,-0.2,1.69,-0.36,"#ff6a6a",0],[0.1,0.1,0.02,0.2,1.69,-0.36,"#ff6a6a",0]]},{"n":"Écran LED","p":22,"b":[[0.54,0.14,0.03,0,1.85,-0.355,"#0a0a14",0],[0.05,0.05,0.02,-0.2,1.825,-0.375,"#4aff9a",0],[0.05,0.05,0.02,-0.1,1.855,-0.375,"#4aff9a",0],[0.05,0.05,0.02,0.0,1.825,-0.375,"#4aff9a",0],[0.05,0.05,0.02,0.10000000000000003,1.855,-0.375,"#4aff9a",0],[0.05,0.05,0.02,0.2,1.825,-0.375,"#4aff9a",0]]}],"backs":[{"n":"Cape rouge","p":20,"b":[[0.8,1.0,0.05,0,0.95,0.31,"#c0392b",0],[0.9,0.1,0.12,0,1.45,0.25,"#8a1c1c",0],[0.1,0.1,0.02,0,1.43,-0.26,"#ffd24a",0]]},{"n":"Cape royale","p":45,"b":[[0.85,1.1,0.05,0,0.9,0.31,"#5a2a8a",0],[0.85,0.12,0.06,0,0.41,0.31,"#f4efe3",0],[0.85,0.1,0.06,0,0.67,0.31,"#f4efe3",0],[1.0,0.14,0.5,0,1.45,0.02,"#f4efe3",0]]},{"n":"Ailes d'ange","p":50,"b":[[0.7,0.1,0.06,-0.6,1.4,0.32,"#ffffff",0],[0.55,0.1,0.06,-0.55,1.28,0.32,"#e8f0ff",0],[0.4,0.1,0.06,-0.5,1.16,0.32,"#ffffff",0],[0.25,0.1,0.06,-0.43,1.04,0.32,"#e8f0ff",0],[0.1,0.5,0.06,-0.3,1.2,0.31,"#e8f0ff",0],[0.7,0.1,0.06,0.6,1.4,0.32,"#ffffff",0],[0.55,0.1,0.06,0.55,1.28,0.32,"#e8f0ff",0],[0.4,0.1,0.06,0.5,1.16,0.32,"#ffffff",0],[0.25,0.1,0.06,0.43,1.04,0.32,"#e8f0ff",0],[0.1,0.5,0.06,0.3,1.2,0.31,"#e8f0ff",0]]},{"n":"Ailes de démon","p":50,"b":[[0.7,0.1,0.06,-0.6,1.4,0.32,"#8a1c1c",0],[0.55,0.1,0.06,-0.55,1.28,0.32,"#2b2b3a",0],[0.4,0.1,0.06,-0.5,1.16,0.32,"#8a1c1c",0],[0.25,0.1,0.06,-0.43,1.04,0.32,"#2b2b3a",0],[0.1,0.5,0.06,-0.3,1.2,0.31,"#2b2b3a",0],[0.7,0.1,0.06,0.6,1.4,0.32,"#8a1c1c",0],[0.55,0.1,0.06,0.55,1.28,0.32,"#2b2b3a",0],[0.4,0.1,0.06,0.5,1.16,0.32,"#8a1c1c",0],[0.25,0.1,0.06,0.43,1.04,0.32,"#2b2b3a",0],[0.1,0.5,0.06,0.3,1.2,0.31,"#2b2b3a",0]]},{"n":"Ailes de papillon","p":42,"b":[[0.6,0.5,0.04,-0.55,1.25,0.32,"#ff6ac8",-0.25],[0.45,0.4,0.04,-0.5,0.75,0.32,"#b06aff",0.2],[0.2,0.2,0.05,-0.55,1.25,0.33,"#ffe600",0],[0.6,0.5,0.04,0.55,1.25,0.32,"#ff6ac8",0.25],[0.45,0.4,0.04,0.5,0.75,0.32,"#b06aff",-0.2],[0.2,0.2,0.05,0.55,1.25,0.33,"#ffe600",0]]},{"n":"Sac à dos","p":18,"b":[[0.5,0.7,0.25,0,0.95,0.37,"#8a5a31",0],[0.5,0.2,0.27,0,1.2,0.37,"#6a4527",0],[0.08,0.7,0.03,-0.2,1.05,-0.26,"#6a4527",0],[0.08,0.7,0.03,0.2,1.05,-0.26,"#6a4527",0]]},{"n":"Jetpack","p":55,"b":[[0.2,0.7,0.2,-0.18,1.05,0.35,"#9a9aa8",0],[0.14,0.25,0.14,-0.18,0.575,0.35,"#ff9a3a",0],[0.07,0.2,0.07,-0.18,0.38,0.35,"#ffe600",0],[0.2,0.7,0.2,0.18,1.05,0.35,"#9a9aa8",0],[0.14,0.25,0.14,0.18,0.575,0.35,"#ff9a3a",0],[0.07,0.2,0.07,0.18,0.38,0.35,"#ffe600",0],[0.5,0.1,0.2,0,1.45,0.35,"#5a5a64",0]]},{"n":"Carapace de tortue","p":30,"b":[[0.7,0.6,0.25,0,1.0,0.38,"#3a8a3a",0],[0.22,0.22,0.03,0,1.01,0.52,"#2f6a28",0],[0.22,0.22,0.03,-0.2,0.71,0.52,"#2f6a28",0],[0.22,0.22,0.03,0.2,0.71,0.52,"#2f6a28",0]]},{"n":"Guitare","p":28,"b":[[0.42,0.4,0.08,0,0.65,0.32,"#c4651a",0],[0.12,0.12,0.02,0,0.64,0.37,"#1a1a1a",0],[0.07,0.7,0.06,0,1.2,0.32,"#6a4527",0],[0.14,0.15,0.06,0,1.625,0.32,"#4a2f1a",0]]},{"n":"Épée géante","p":35,"b":[[0.1,1.3,0.03,0,0.9,0.33,"#d8e0f0",0.6],[0.3,0.06,0.05,-0.06,0.43,0.33,"#ffd24a",0.6]]},{"n":"Queue de renard","p":22,"b":[[0.2,0.2,0.5,0,0.45,0.5,"#e87a1a",0],[0.2,0.2,0.2,0,0.5,0.85,"#ffffff",0]]},{"n":"Bouée canard","p":16,"b":[[1.0,0.2,0.14,0,0.65,-0.38,"#ffd24a",0],[1.0,0.2,0.14,0,0.65,0.38,"#ffd24a",0],[0.14,0.2,0.9,-0.5,0.65,0,"#ffd24a",0],[0.14,0.2,0.9,0.5,0.65,0,"#ffd24a",0],[0.2,0.1,0.02,0,0.67,-0.46,"#d9362b",0]]},{"n":"Ailes de dragon","p":65,"b":[[0.1,0.9,0.06,-0.3,1.0,0.33,"#2a8a3a",0],[0.55,0.7,0.03,-0.65,0.95,0.33,"#3aa84a",-0.1],[0.08,0.2,0.06,-0.95,1.35,0.33,"#8a1c1c",0],[0.1,0.9,0.06,0.3,1.0,0.33,"#2a8a3a",0],[0.55,0.7,0.03,0.65,0.95,0.33,"#3aa84a",0.1],[0.08,0.2,0.06,0.95,1.35,0.33,"#8a1c1c",0]]},{"n":"Cape étoilée","p":38,"b":[[0.8,1.0,0.05,0,0.95,0.31,"#1a2a6a",0],[0.06,0.06,0.02,-0.25,1.23,0.34,"#ffe600",0],[0.06,0.06,0.02,0.2,1.03,0.34,"#ffe600",0],[0.06,0.06,0.02,-0.1,0.83,0.34,"#ffe600",0],[0.06,0.06,0.02,0.28,0.63,0.34,"#ffe600",0],[0.06,0.06,0.02,-0.28,0.53,0.34,"#ffe600",0],[0.06,0.06,0.02,0.0,1.33,0.34,"#ffe600",0]]}],"pets":[{"n":"Petit canard","p":30,"b":[[0.3,0.2,0.4,0,0.15,0,"#f2d030",0],[0.18,0.18,0.18,0,0.29,-0.18,"#f2d030",0],[0.12,0.05,0.1,0,0.285,-0.3,"#f08a20",0],[0.04,0.04,0.02,-0.05,0.32,-0.28,"#000000",0],[0.04,0.04,0.02,0.05,0.32,-0.28,"#000000",0],[0.08,0.1,0.08,0,0.2,0.22,"#f2d030",0]]},{"n":"Chat noir","p":40,"b":[[0.26,0.24,0.5,0,0.17,0,"#1a1a1a",0],[0.24,0.22,0.22,0,0.31,-0.3,"#1a1a1a",0],[0.07,0.1,0.06,-0.08,0.45,-0.3,"#1a1a1a",0],[0.07,0.1,0.06,0.08,0.45,-0.3,"#1a1a1a",0],[0.04,0.04,0.02,-0.06,0.32,-0.42,"#7affb0",0],[0.04,0.04,0.02,0.06,0.32,-0.42,"#7affb0",0],[0.06,0.4,0.06,0,0.35,0.28,"#1a1a1a",0]]},{"n":"Chien roux","p":45,"b":[[0.3,0.28,0.5,0,0.24,0,"#c4651a",0],[0.26,0.24,0.26,0,0.4,-0.3,"#c4651a",0],[0.1,0.16,0.06,-0.15,0.36,-0.3,"#8a4a12",0],[0.1,0.16,0.06,0.15,0.36,-0.3,"#8a4a12",0],[0.1,0.08,0.1,0,0.32,-0.46,"#2b1d14",0],[0.07,0.2,0.07,0,0.35,0.3,"#c4651a",0.5],[0.08,0.1,0.08,-0.1,0.05,-0.18,"#8a4a12",0],[0.08,0.1,0.08,0.1,0.05,-0.18,"#8a4a12",0],[0.08,0.1,0.08,-0.1,0.05,0.18,"#8a4a12",0],[0.08,0.1,0.08,0.1,0.05,0.18,"#8a4a12",0]]},{"n":"Slime vert","p":25,"b":[[0.42,0.3,0.42,0,0.15,0,"#5adf6a",0],[0.32,0.14,0.32,0,0.37,0,"#7aff8a",0],[0.06,0.08,0.02,-0.1,0.22,-0.22,"#000000",0],[0.06,0.08,0.02,0.1,0.22,-0.22,"#000000",0]]},{"n":"Fantôme","p":35,"b":[[0.4,0.5,0.3,0,0.4,0,"#f4f4ff",0],[0.1,0.1,0.3,-0.15,0.1,0,"#f4f4ff",0],[0.1,0.1,0.3,0.15,0.1,0,"#f4f4ff",0],[0.08,0.1,0.02,-0.09,0.51,-0.16,"#1a1a2a",0],[0.08,0.1,0.02,0.09,0.51,-0.16,"#1a1a2a",0]]},{"n":"Mini robot","p":50,"b":[[0.3,0.3,0.3,0,0.27,0,"#9a9aa8",0],[0.22,0.2,0.22,0,0.52,0,"#c0c0cc",0],[0.05,0.05,0.02,-0.06,0.525,-0.12,"#4aff9a",0],[0.05,0.05,0.02,0.06,0.525,-0.12,"#4aff9a",0],[0.03,0.14,0.03,0,0.69,0,"#5a5a64",0],[0.08,0.08,0.34,-0.0,0.04,0,"#2b2b3a",0],[0.1,0.1,0.1,0,0.79,0,"#ff3a3a",0]]},{"n":"Méduse lumineuse","p":48,"b":[[0.4,0.2,0.4,0,0.6,0,"#b06aff",0],[0.3,0.1,0.3,0,0.75,0,"#d8a0ff",0],[0.05,0.4,0.05,-0.12,0.3,-0.12,"#d8a0ff",0],[0.05,0.4,0.05,0.12,0.3,-0.12,"#d8a0ff",0],[0.05,0.4,0.05,-0.12,0.3,0.12,"#d8a0ff",0],[0.05,0.4,0.05,0.12,0.3,0.12,"#d8a0ff",0],[0.05,0.4,0.05,0,0.3,0,"#d8a0ff",0]]},{"n":"Dragonneau","p":70,"b":[[0.28,0.26,0.5,0,0.19,0,"#3aa84a",0],[0.24,0.22,0.24,0,0.35,-0.3,"#3aa84a",0],[0.06,0.12,0.06,-0.08,0.5,-0.3,"#8a1c1c",0],[0.06,0.12,0.06,0.08,0.5,-0.3,"#8a1c1c",0],[0.3,0.04,0.2,-0.2,0.32,0.05,"#2a8a3a",0.3],[0.3,0.04,0.2,0.2,0.32,0.05,"#2a8a3a",-0.3],[0.08,0.08,0.4,0,0.14,0.4,"#3aa84a",0],[0.04,0.04,0.02,-0.05,0.36,-0.43,"#ffe600",0],[0.04,0.04,0.02,0.05,0.36,-0.43,"#ffe600",0]]},{"n":"Lapin blanc","p":32,"b":[[0.28,0.26,0.36,0,0.18,0,"#ffffff",0],[0.2,0.2,0.2,0,0.32,-0.18,"#ffffff",0],[0.06,0.24,0.04,-0.06,0.52,-0.18,"#ffffff",0],[0.06,0.24,0.04,0.06,0.52,-0.18,"#ffffff",0],[0.04,0.04,0.02,-0.05,0.32,-0.28,"#ff4a5a",0],[0.04,0.04,0.02,0.05,0.32,-0.28,"#ff4a5a",0],[0.1,0.1,0.1,0,0.15,0.22,"#f4efe3",0]]},{"n":"Cookie vivant","p":36,"b":[[0.4,0.4,0.1,0,0.2,0,"#c4965a",0],[0.08,0.08,0.02,-0.08,0.3,-0.06,"#ffffff",0],[0.08,0.08,0.02,0.08,0.3,-0.06,"#ffffff",0],[0.04,0.04,0.02,-0.08,0.28,-0.07,"#000000",0],[0.04,0.04,0.02,0.08,0.28,-0.07,"#000000",0],[0.1,0.04,0.02,0,0.14,-0.06,"#4a2f1a",0],[0.07,0.07,0.02,0.12,0.115,-0.06,"#4a2f1a",0],[0.07,0.07,0.02,-0.13,0.055,-0.06,"#4a2f1a",0]]},{"n":"Cristal flottant","p":58,"b":[[0.2,0.45,0.2,0,0.725,0,"#ff5ae0",0.0],[0.3,0.2,0.3,0,0.72,0,"#ff8aea",0],[0.12,0.12,0.12,0,1.04,0,"#ffc8f4",0],[0.12,0.12,0.12,0,0.41,0,"#d02ab0",0]]},{"n":"Champignon marcheur","p":28,"b":[[0.14,0.2,0.14,0,0.1,0,"#f4efe3",0],[0.42,0.14,0.42,0,0.27,0,"#d9362b",0],[0.1,0.04,0.1,-0.1,0.36,-0.08,"#ffffff",0],[0.1,0.04,0.1,0.1,0.36,0.06,"#ffffff",0],[0.04,0.04,0.02,-0.04,0.12,-0.08,"#000000",0],[0.04,0.04,0.02,0.04,0.12,-0.08,"#000000",0]]}],"fx":[{"n":"Cœurs","p":20,"m":"up","c":["#ff4a9a","#ff8ac8","#ff2a5a"],"z":0.2,"a":0},{"n":"Feuilles d'automne","p":16,"m":"down","c":["#d9362b","#f08a20","#e8b830","#8a5a31"],"z":0.17,"a":0},{"n":"Étoiles en orbite","p":28,"m":"orbit","c":["#ffe600","#ffffff"],"z":0.2,"a":1},{"n":"Fumée","p":14,"m":"up","c":["#5a5a64","#8a8a94","#2b2b3a"],"z":0.24,"a":0},{"n":"Pétales de cerisier","p":22,"m":"down","c":["#ffb0c8","#ff8ac8","#ffffff"],"z":0.15,"a":0},{"n":"Éclairs","p":32,"m":"flick","c":["#fff2a0","#7affea","#ffffff"],"z":0.2,"a":1},{"n":"Âmes errantes","p":34,"m":"spiral","c":["#7affea","#cfffff"],"z":0.2,"a":1},{"n":"Pièces d'or","p":30,"m":"down","c":["#ffd24a","#e8b830"],"z":0.17,"a":0},{"n":"Galaxie","p":45,"m":"orbit","c":["#b06aff","#4ab0ff","#ff6ac8","#ffffff"],"z":0.18,"a":1},{"n":"Confettis","p":18,"m":"down","c":["#ff4a5a","#4ab0ff","#ffd24a","#4aff9a","#ff6ac8"],"z":0.16,"a":0},{"n":"Lucioles","p":26,"m":"flick","c":["#d8ff2a","#a8ff4a"],"z":0.16,"a":1},{"n":"Pluie de cookies","p":24,"m":"down","c":["#c4965a","#4a2f1a"],"z":0.22,"a":0},{"n":"Nuée de pixelanus","p":0,"m":"swarm","c":["#050505","#14100e","#000000","#2b1d14"],"z":0.075,"a":0,"t":1,"N":150}],"colors":[{"n":"Or","p":6,"c":"#e8b830"},{"n":"Argent","p":6,"c":"#c0c0d0"},{"n":"Bordeaux","p":6,"c":"#7a1530"},{"n":"Bleu nuit","p":6,"c":"#1a2a6a"},{"n":"Rose fluo","p":6,"c":"#ff2ad0"},{"n":"Citron","p":6,"c":"#d8ff2a"},{"n":"Cuivre","p":6,"c":"#b4602f"},{"n":"Lavande","p":6,"c":"#b8a0e8"},{"n":"Cyan néon","p":6,"c":"#00f0ff"},{"n":"Corail","p":6,"c":"#ff7a6a"},{"n":"Olive","p":6,"c":"#6a7a2a"},{"n":"Sable","p":6,"c":"#d8c090"}],"skins":[{"n":"Bleu","p":8,"c":"#4a8fff"},{"n":"Rose","p":8,"c":"#ff9ac8"},{"n":"Orange","p":8,"c":"#ff8a3a"},{"n":"Pierre","p":8,"c":"#9a9aa8"},{"n":"Doré","p":8,"c":"#ffd24a"},{"n":"Rouge","p":8,"c":"#d42a1e"},{"n":"Fantôme","p":8,"c":"#f4f4ff"},{"n":"Ébène","p":8,"c":"#3a2a22"},{"n":"Cyan","p":8,"c":"#7affea"}]};
  
var FREEN = { hats: 6, glasses: 1, backs: 1, pets: 1, fx: 7, colors: 12, skins: 6 };
function fxd(k) { return COSM.fx[k - 7]; }
function fxPos(d, i, N, t, s) {
  var a, r, y, m = d.m, q;
  if (m === "up") { y = (t * .4 + s) % 1; r = .45 + .3 * Math.sin(t + s * 9); a = s * 50 + t * .7; return [Math.cos(a) * r, y * 2.6, Math.sin(a) * r]; }
  if (m === "down") { y = (t * .45 + s) % 1; r = .5 + s * .8; a = s * 60 + t * .3; return [Math.cos(a) * r, 2.7 - y * 2.7, Math.sin(a) * r]; }
  if (m === "orbit") { a = t * (i % 2 ? 1.3 : -1) + s * 6.283; r = .7 + (i % 3) * .18; return [Math.cos(a) * r, .3 + (i / N) * 2.1, Math.sin(a) * r]; }
  if (m === "swarm") { a = s * 6.283 + t * (.5 + s * 1.3) * (i % 2 ? 1 : -1); r = .22 + ((s * 7.31) % 1) * 1.05 + .1 * Math.sin(t * 2.6 + s * 40); return [Math.cos(a) * r, .085 + .025 * Math.abs(Math.sin(t * 5 + s * 50)), Math.sin(a) * r]; }
  if (m === "spiral") { y = (t * .35 + s) % 1; a = y * 14 + s * 6.283; r = .3 + .5 * y; return [Math.cos(a) * r, y * 2.7, Math.sin(a) * r]; }
  q = Math.floor(t * 8 + s * 30); a = s * 6.283 + q * 1.7; r = .4 + ((q * .37 + s) % 1) * .5; y = ((q * .53 + s) % 1) * 2.6; return [Math.cos(a) * r, y, Math.sin(a) * r];
}

  var LK = window.YYAvatar ? YYAvatar.LOOK : { hair: ["Court"], hairC: { n: ["Brun"], h: ["#4a2f1a"] }, eye: ["Normaux"], eyeC: { n: ["Noir"], h: ["#1a1a22"] }, acc: [] };
  var OK = "yyCosmetics", PK = "yyMpProfile", COIN = "yyGertrudeCoin";
  var KEYS = { hats: "h", glasses: "g", backs: "b", pets: "k", fx: "p", colors: "c", skins: "s" };
  var TITLES = { hats: "Chapeaux", glasses: "Visage", backs: "Dos", pets: "Compagnons", fx: "Effets", colors: "Tenues", skins: "Teints" };
  var ORDER = ["hats", "glasses", "backs", "pets", "fx", "colors", "skins"];
  var FREE = {
    hats: ["Aucun", "Haut-de-forme", "Couronne", "Cornes", "Bonnet", "Casquette"], glasses: ["Aucun"], backs: ["Aucun"], pets: ["Aucun"],
    fx: ["Aucun", "Etincelles", "Flammes", "Neige", "Bulles", "Arc-en-ciel", "Sucre"],
    colors: ["Rouge", "Bleu", "Jaune", "Violet", "Vert menthe", "Orange", "Rose", "Turquoise", "Blanc", "Noir", "Marron", "Vert"],
    skins: ["Clair", "Tres clair", "Hale", "Fonce", "Vert", "Violet"]
  };
  var FREEHEX = { colors: ["#ff4a5a", "#4ab0ff", "#ffd24a", "#b06aff", "#4aff9a", "#ff8a3a", "#ff6ac8", "#7affea", "#ffffff", "#2b2b3a", "#8a5a31", "#78cc58"], skins: ["#f0c8a0", "#ffe0c8", "#d9a066", "#8d5524", "#78cc58", "#b8a0e8"] };
  function names(cat) { return FREE[cat].concat(COSM[cat].map(function (x) { return x.n; })); }
  function hex(cat) { return FREEHEX[cat].concat(COSM[cat].map(function (x) { return x.c; })); }
  function count(cat) { return FREE[cat].length + COSM[cat].length; }
  function price(cat, i) { return i < FREEN[cat] ? 0 : COSM[cat][i - FREEN[cat]].p; }
  function owned() { var o = null; try { o = JSON.parse(localStorage.getItem(OK)); } catch (e) {} return o && typeof o === "object" ? o : {}; }
  function has(cat, i) { return i < FREEN[cat] || !!owned()[KEYS[cat] + i]; }
  function coinR() { var o = null; try { o = JSON.parse(localStorage.getItem(COIN)); } catch (e) {} return { gc: o && o.gc > 0 ? Math.floor(o.gc) : 0, yole: o && o.yole > 0 ? Math.floor(o.yole) : 0 }; }
  function coinW(w) { try { localStorage.setItem(COIN, JSON.stringify(w)); } catch (e) {} }
  function ci(v, a, b) { v = v | 0; return v < a ? a : v > b ? b : v; }
  function swarmIdx() { for (var j = 0; j < COSM.fx.length; j++) if (COSM.fx[j].t && COSM.fx[j].m === "swarm") return FREEN.fx + j; return -1; }
  function sanit(o) {
    o = o && typeof o === "object" ? o : {};
    var p = { n: String(o.n == null ? "" : o.n).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16) };
    ORDER.forEach(function (c) { var k = KEYS[c], v = ci(o[k], 0, count(c) - 1); p[k] = has(c, v) ? v : 0; });
    var swI = swarmIdx(), wasSw = swI >= 0 && p.p === swI; p.pw = ((o.pw | 0) || wasSw) && swI >= 0 && has("fx", swI) ? 1 : 0; if (wasSw) p.p = 0;   /* la nuee est un calque : elle se combine avec un autre effet */
    p.hr = ci(o.hr, 0, LK.hair.length - 1); p.hc = ci(o.hc, 0, LK.hairC.h.length - 1); p.ey = ci(o.ey, 0, LK.eye.length - 1); p.ec = ci(o.ec, 0, LK.eyeC.h.length - 1); p.ac = ci(o.ac, 0, (1 << LK.acc.length) - 1);
    return p;
  }
  function getProf() { var o = null; try { o = JSON.parse(localStorage.getItem(PK)); } catch (e) {} var p = sanit(o); if (!o) p.c = 1; return p; }
  function setProf(p) { try { localStorage.setItem(PK, JSON.stringify(sanit(p))); return true; } catch (e) { return false; } }

  /* ---------- apercu 2D (48 x 60) ---------- */
  function rnd(i) { var x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); }
  function pcolF(k, i, N) { return k === 1 ? (i % 3 ? "#ffd84a" : "#ffffff") : k === 2 ? (i % 2 ? "#ff7a1a" : "#ffd24a") : k === 3 ? "#ffffff" : k === 4 ? "#9fe6ff" : k === 5 ? "hsl(" + Math.round(i / N * 360) + ",100%,60%)" : (i % 3 ? "#fffdf6" : "#6a3a20"); }
  function pposF(k, i, N, t) {
    var s = rnd(i), a, r, y;
    if (k >= 7) { var d = fxd(k); return fxPos(d, i, N, t, s); }
    if (k === 1) { a = t * 1.8 + s * 6.283; r = .8 + .25 * Math.sin(t * 2 + s * 9); return [Math.cos(a) * r, 1.1 + Math.sin(t * 1.3 + s * 20) * .9, Math.sin(a) * r]; }
    if (k === 2) { y = (t * .8 + s) % 1; r = .55 * (1 - y) + .1; a = s * 40 + t * 2; return [Math.cos(a) * r, .1 + y * 2.3, Math.sin(a) * r]; }
    if (k === 3) { y = (t * .45 + s) % 1; r = .5 + s * .8; a = s * 60 + t * .3; return [Math.cos(a) * r, 2.7 - y * 2.7, Math.sin(a) * r]; }
    if (k === 4) { y = (t * .35 + s) % 1; r = .5 + .3 * Math.sin(t + s * 9); a = s * 50 + t; return [Math.cos(a) * r, y * 2.6, Math.sin(a) * r]; }
    if (k === 5) { a = t * (i % 2 ? 1.4 : -1.1) + s * 6.283; r = .75 + (i % 2) * .25; return [Math.cos(a) * r, .3 + (i / N) * 2.1, Math.sin(a) * r]; }
    y = (t * .6 + s) % 1; r = .45 + s * .7; a = s * 70 + t * .5; return [Math.cos(a) * r, 2.7 - y * 2.7, Math.sin(a) * r];
  }
  function drawAvatar(g, prof, t) {
    var k = prof.p | 0, fdN = k >= 7 && fxd(k) && fxd(k).N, N = fdN || (k === 5 ? 36 : 28), P = [], i, q, H = hex("colors"), S = hex("skins");
    g.clearRect(0, 0, 48, 60);
    g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(12, 53, 24, 3);
    if (k) for (i = 0; i < N; i++) { q = pposF(k, i, N, t); P.push({ x: q[0], y: q[1], z: q[2], c: k >= 7 ? fxd(k).c[i % fxd(k).c.length] : pcolF(k, i, N) }); }
    var swK = swarmIdx(); if (prof.pw && swK >= 0 && k !== swK) for (i = 0; i < 80; i++) { q = pposF(swK, i, 80, t); P.push({ x: q[0], y: q[1], z: q[2], c: fxd(swK).c[i % fxd(swK).c.length] }); }
    function dots(front) { P.forEach(function (d) { if ((d.z >= 0) === front) { g.fillStyle = d.c; g.fillRect(Math.round(24 + d.x * 13), Math.round(54 - d.y * 19), 2, 2); } }); }
    function R(c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    function boxes(list, zone, behind) {
      if (!list) return;
      list.forEach(function (b) {
        if ((b[5] > .2) !== behind) return;
        var w = b[0], h = b[1], x = b[3], cy = b[4];
        if (zone === "head") R(b[6], 24 + x * 25.5 - w * 12.75, 17 - (cy - 1.8) * 25.5 - h * 12.75, w * 25.5, h * 25.5);
        else if (zone === "back") R(b[6], 24 + x * 25.5 - w * 12.75, 24 + (1.5 - cy) * 21 - h * 10.5, w * 25.5, h * 21);
        else R(b[6], 24 + (x + .95) * 17 - w * 8.5, 53 - cy * 21 - h * 10.5, w * 17, h * 21);
      });
    }
    var hat = prof.h | 0, gls = COSM.glasses[(prof.g | 0) - 1], bck = COSM.backs[(prof.b | 0) - 1], pet = COSM.pets[(prof.k | 0) - 1], ph = hat >= FREEN.hats ? COSM.hats[hat - FREEN.hats] : null;
    dots(false);
    if (bck) boxes(bck.b, "back", true);
    if (ph) boxes(ph.b, "head", true);
    if ((prof.ac | 0) & 32) R("#8a1c3a", 11, 24, 26, 27);
    R("#2a2a38", 17, 44, 6, 9); R("#2a2a38", 25, 44, 6, 9);
    R(H[ci(prof.c, 0, H.length - 1)], 14, 24, 20, 21); R("rgba(255,255,255,.28)", 14, 24, 20, 2); R("rgba(0,0,0,.18)", 14, 43, 20, 2);
    var skC = S[ci(prof.s, 0, S.length - 1)], hrC = LK.hairC.h[ci(prof.hc, 0, LK.hairC.h.length - 1)], eyC = LK.eyeC.h[ci(prof.ec, 0, LK.eyeC.h.length - 1)], hs = prof.hr | 0, ey = prof.ey | 0, ac = prof.ac | 0;
    if (hs === 2) { R(hrC, 14, 10, 3, 18); R(hrC, 31, 10, 3, 18); R(hrC, 16, 10, 16, 6); }
    if (hs === 5) R(hrC, 12, 3, 24, 14);
    if (hs === 6) { R(hrC, 11, 10, 4, 11); R(hrC, 33, 10, 4, 11); }
    if (hs === 3) R(hrC, 31, 11, 4, 12);
    R(skC, 17, 10, 14, 14);
    var BR = hrC;
    if (ey === 0) { R("#fff", 19, 15, 4, 3); R(eyC, 21, 15, 2, 3); R("#fff", 25, 15, 4, 3); R(eyC, 27, 15, 2, 3); }
    else if (ey === 1) { R("#fff", 19, 14, 5, 5); R(eyC, 20, 15, 3, 4); R("#fff", 22, 15, 1, 1); R("#fff", 25, 14, 5, 5); R(eyC, 26, 15, 3, 4); R("#fff", 28, 15, 1, 1); }
    else if (ey === 2) { R(eyC, 20, 16, 2, 2); R(eyC, 26, 16, 2, 2); }
    else if (ey === 3) { R("#222", 19, 16, 4, 1); R("#222", 19, 15, 1, 1); R("#222", 22, 15, 1, 1); R("#222", 25, 16, 4, 1); R("#222", 25, 15, 1, 1); R("#222", 28, 15, 1, 1); }
    else if (ey === 4) { R("#fff", 19, 15, 4, 3); R(eyC, 21, 16, 2, 2); R("#fff", 25, 15, 4, 3); R(eyC, 25, 16, 2, 2); R(BR, 19, 12, 2, 1); R(BR, 21, 13, 2, 1); R(BR, 25, 13, 2, 1); R(BR, 27, 12, 2, 1); }
    else if (ey === 5) { R("#fff", 19, 16, 4, 2); R(eyC, 20, 16, 2, 2); R("#222", 19, 15, 4, 1); R("#fff", 25, 16, 4, 2); R(eyC, 26, 16, 2, 2); R("#222", 25, 15, 4, 1); }
    else { R("#fff", 20, 14, 8, 5); R(eyC, 22, 15, 4, 3); R("#000", 23, 16, 2, 1); }
    if (ey !== 4 && ey !== 6) { R(BR, 19, 13, 4, 1); R(BR, 25, 13, 4, 1); }
    R("#8a3a3a", 22, 20, 4, 1);
    if (hs === 0 || hs === 2 || hs === 3 || hs === 4 || hs === 6 || hs === 9) { R(hrC, 16, 8, 16, 3); R(hrC, 16, 10, 2, 5); R(hrC, 30, 10, 2, 5); }
    if (hs === 5) R(hrC, 16, 6, 16, 5);
    if (hs === 7) { R(hrC, 15, 7, 18, 5); R(hrC, 16, 12, 16, 2); R(hrC, 15, 12, 2, 8); R(hrC, 31, 12, 2, 8); }
    if (hs === 8) R(hrC, 22, 2, 4, 9);
    if (hs === 4) { R(hrC, 17, 5, 2, 4); R(hrC, 21, 3, 2, 6); R(hrC, 25, 3, 2, 6); R(hrC, 29, 5, 2, 4); }
    if (hs === 9) R(hrC, 21, 3, 6, 5);
    if (hs === 3) R("#d9362b", 30, 9, 2, 2);
    if (hs === 6) { R("#d9362b", 12, 9, 3, 2); R("#d9362b", 33, 9, 3, 2); }
    if (ac & 1) { R("#d9362b", 14, 23, 20, 3); R("#d9362b", 27, 26, 4, 7); }
    if (ac & 2) { R("#d42a1e", 20, 24, 3, 3); R("#d42a1e", 25, 24, 3, 3); R("#8a1c1c", 23, 25, 2, 2); }
    if (ac & 4) { R(hrC, 18, 19, 12, 4); R(hrC, 20, 23, 8, 2); }
    if (ac & 8) R(hrC, 20, 18, 8, 2);
    if (ac & 16) { R("#ffd24a", 19, 25, 10, 1); R("#ffd24a", 23, 26, 2, 3); }
    if (ac & 64) { R("#ffd24a", 15, 17, 2, 3); R("#ffd24a", 31, 17, 2, 3); }
    if (ac & 128) { R("#111", 24, 14, 6, 5); R("#111", 17, 13, 14, 1); }
    if (ac & 256) R("#e02020", 22, 17, 4, 3);
    if (ac & 512) { R("rgba(255,90,120,.6)", 18, 18, 3, 2); R("rgba(255,90,120,.6)", 27, 18, 3, 2); }
    if (hat === 1) { R("#1a1a1a", 13, 8, 22, 3); R("#1a1a1a", 18, 0, 12, 9); R("#d9362b", 18, 6, 12, 2); }
    else if (hat === 2) { R("#ffd24a", 16, 7, 16, 4); R("#ffd24a", 16, 3, 3, 5); R("#ffd24a", 22, 2, 4, 6); R("#ffd24a", 29, 3, 3, 5); R("#d9362b", 23, 8, 2, 2); }
    else if (hat === 3) { R("#e04040", 15, 3, 3, 8); R("#e04040", 14, 1, 2, 3); R("#e04040", 30, 3, 3, 8); R("#e04040", 32, 1, 2, 3); }
    else if (hat === 4) { R("#4a8fff", 16, 4, 16, 6); R("#ffffff", 15, 9, 18, 3); R("#ffffff", 22, 1, 4, 4); }
    else if (hat === 5) { R("#d9362b", 16, 5, 16, 5); R("#9c1a15", 14, 10, 20, 2); }
    if (ph) boxes(ph.b, "head", false);
    if (gls) boxes(gls.b, "head", false);
    if (bck) boxes(bck.b, "back", false);
    if (pet) { boxes(pet.b, "pet", true); boxes(pet.b, "pet", false); }
    dots(true);
  }

  /* ---------- boutique n°3 ---------- */
  var shopHost = null;
  function openShop() {
    if (shopHost) return;
    var cat = "hats", sh;
    shopHost = document.createElement("div"); shopHost.id = "style-host"; shopHost.style.visibility = "visible"; document.body.appendChild(shopHost);
    sh = shopHost.attachShadow({ mode: "open" });
    sh.innerHTML = "<style>:host{all:initial}*{box-sizing:border-box}#bg{position:fixed;inset:0;z-index:2147483647;background:rgba(10,6,20,.85);display:flex;align-items:center;justify-content:center;padding:10px;font-family:'Courier New',monospace;color:#ffe9b8}" +
      "#bx{width:min(760px,100%);max-height:100%;display:flex;flex-direction:column;background:#2b1d14;border:4px solid #ffd34d;box-shadow:6px 6px 0 #ff00c8;padding:12px}h2{margin:0 0 6px;text-align:center;font-size:20px}" +
      "button{font:inherit;font-size:13px;background:#ffd34d;color:#2b1d14;border:3px solid #2b1d14;box-shadow:3px 3px 0 #ff00c8;padding:6px 8px;cursor:pointer}button:active{transform:translate(3px,3px);box-shadow:none}button:disabled{opacity:.45;cursor:default}" +
      ".bal{text-align:center;border:3px solid #ffd34d;padding:5px;margin-bottom:6px}.tabs{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0}.tabs button.on{background:#ff00c8;color:#fff}" +
      ".grid{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;padding:4px}.card{background:#1a110b;border:2px solid #7a5a2a;padding:6px;text-align:center;font-size:12px;display:flex;flex-direction:column;gap:4px;align-items:center}" +
      "canvas{width:96px;height:120px;image-rendering:pixelated;background:linear-gradient(#2c3a6a 0 86%,#3f5a3a 86%);border:2px solid #000}.p{color:#ffd34d;font-size:14px}#sm{text-align:center;min-height:18px;margin:6px 0;color:#8dffb0;font-size:13px}</style>" +
      "<div id='bg'><div id='bx'><h2>Boutique de style</h2><div class='bal'>Solde : <b id='bal'>0</b> Gertrudecoin(s)</div><div class='tabs' id='tabs'></div><div class='grid' id='grid'></div><div id='sm'></div><button id='x'>Fermer</button></div></div>";
    var $ = function (i) { return sh.getElementById(i); }, cv = [], raf = 0;
    function msg(m) { $("sm").textContent = m; }
    function draw() {
      var w = coinR(), pr = getProf(), own = owned(); $("bal").textContent = w.gc; $("tabs").innerHTML = ""; $("grid").innerHTML = ""; cv = [];
      ORDER.forEach(function (c) { var b = document.createElement("button"); b.textContent = TITLES[c]; if (c === cat) b.className = "on"; b.onclick = function () { cat = c; draw(); }; $("tabs").appendChild(b); });
      var key = KEYS[cat];
      COSM[cat].forEach(function (x, j) {
        if (x.t) return;   /* cosmetique de trophee : pas en vente */
        var idx = FREEN[cat] + j, have = !!own[key + idx], eq = pr[key] === idx, card = document.createElement("div"), pv = document.createElement("canvas"), b = document.createElement("button");
        card.className = "card"; pv.width = 48; pv.height = 60; var pp = { c: pr.c, s: pr.s, h: 0, g: 0, b: 0, k: 0, p: 0 }; pp[key] = idx; cv.push([pv, pp]); drawAvatar(pv.getContext("2d"), pp, 0.4);
        card.appendChild(pv); var nm = document.createElement("b"); nm.textContent = x.n; card.appendChild(nm);
        var pe = document.createElement("div"); pe.className = "p"; pe.textContent = have ? "Possédé" : x.p + " GC"; card.appendChild(pe);
        b.textContent = eq ? "Équipé" : have ? "Équiper" : "Acheter"; b.disabled = eq || (!have && w.gc < x.p);
        b.onclick = function () {
          var pf = getProf();
          if (!have) { var wl = coinR(); if (wl.gc < x.p) { msg("Pas assez de Gertrudecoins."); return; } wl.gc -= x.p; coinW(wl); var o = owned(); o[key + idx] = 1; try { localStorage.setItem(OK, JSON.stringify(o)); } catch (e) {} }
          pf[key] = idx; setProf(pf); msg(x.n + (have ? " équipé." : " acheté et équipé ! Visible chez le styliste du château et en multijoueur.")); draw();
        };
        card.appendChild(b); $("grid").appendChild(card);
      });
    }
    function anim(ts) { if (!shopHost) return; cv.forEach(function (c) { if (c[1].p) drawAvatar(c[0].getContext("2d"), c[1], ts / 1000); }); raf = requestAnimationFrame(anim); }
    $("x").onclick = function () { cancelAnimationFrame(raf); shopHost.remove(); shopHost = null; };
    sh.getElementById("bg").addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    draw(); raf = requestAnimationFrame(anim);
  }
  window.__yyCosm = { swarmIdx: swarmIdx, grantSwarm: function () { var j = -1; COSM.fx.forEach(function (x, q) { if (x.t && x.m === "swarm") j = q; }); if (j < 0) return -1; var idx = FREEN.fx + j, o = owned(); o[KEYS.fx + idx] = 1; try { localStorage.setItem(OK, JSON.stringify(o)); } catch (e) {} return idx; }, data: COSM, names: names, hex: hex, count: count, price: price, has: has, owned: owned, sanit: sanit, draw: drawAvatar, openShop: openShop, getProf: getProf, setProf: setProf, FREEN: FREEN, KEYS: KEYS, count0: count };
  var shops = window.__marcheShops = window.__marcheShops || [];
  shops[2] = { name: "Boutique de style", note: "cosmétiques multijoueur", onClick: function () { openShop(); } };
})();
