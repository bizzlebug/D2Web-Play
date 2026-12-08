const ACT5_QUEST_STRINGS={
  "qstsa5q1": "Siege on Harrogath",
  "qstsa5q2": "Rescue on Mount Arreat",
  "qstsa5q21": "Find the Soldiers in the Frigid Highlands.",
  "qstsa5q22": "Rescue %d more Soldiers in the Frigid Highlands.",
  "qstsa5q23": "Return to Qual-Kehk for your reward.",
  "qstsa5q24": "Apply the Runes to a Socketed item in this order:",
  "qstsa5q3": "Prison of Ice",
  "qstsa5q31": "Look for Anya under the Crystalline Passage by the Frozen River.",
  "qstsa5q32": "Talk to Malah.",
  "qstsa5q33": "Use the potion Malah gave you to thaw Anya.",
  "qstsa5q34": "Talk to Malah for your reward.",
  "qstsa5q35": "Talk to Anya.",
  "qstsa5q4": "Betrayal of Harrogath",
  "qstsa5q41": "Take Anya's portal to Nihlathak's Temple.",
  "qstsa5q42": "Kill Nihlathak.",
  "qstsa5q43": "Talk to Anya before you continue through the Crystalline Passage, past the Glacial Trail, to proceed up Mount Arreat to the Summit.",
  "qstsa5q5": "Rite of Passage",
  "qstsa5q51": "Travel through the Ancient's Way to find the Ancients at the Arreat Summit.",
  "qstsa5q52": "Consult with the Ancients by activating the Altar of the Heavens.",
  "qstsa5q53": "Defeat all three Ancients without leaving Mount Arreat.",
  "qstsa5q6": "Eve of Destruction",
  "qstsa5q61": "Consult with the Ancients.",
  "qstsa5q62": "Kill Baal.",
  "qstsa5q63": "Talk to Tyreal.",
  "qstsa5q64": "Take Tyreal's Portal to Safety.",
  "qsta5q11": "Stop the Siege by killing Shenk the Overseer in the Bloody Foothills.",
  "qsta5q14": "Larzuk will add sockets to the item of your choice.",
  "qsta5q12": "Kill Shenk the Overseer.",
  "qsta5q13": "Go talk to Larzuk for your reward.",
  "qstsa5q31a": "Rescue Anya.",
  "qstsa5q43a": "Anya will personalize an item for you.",
  "qstsa5q42a": "Find Nihlathak in the Halls of Vaught.",
  "qstsa5q62a": "Kill Baal in the Worldstone Chamber before he corrupts it.",
  "qstsa5q62b": "Kill Baal's Minions.",
  "qstsa5q61a": "Find Baal's Throne Room.",
  "qstsa5q21a": "Free the soldiers from their prison and lead them back to town."
};
const ACT5_QUEST_LINES={
  "A5Q1InitLarzuk": {
    "text": "If you're here to defeat Baal, you must \nprove it!\n \nAs we speak, Harrogath is under siege \nby Baal's demons. Catapults rain death \njust outside the town walls.\n \nBaal himself travels up the sacred \nmountain, having left in charge here \none of his most vicious generals, Shenk \nthe Overseer. A ruthless taskmaster, \nhe lashes his own minions into suicidal \nfrenzies on the battlefield.\n \nIf you wish to prove yourself to us, \ndestroy the monster, Shenk, that \ncommands those infernal catapults \noutside Harrogath.  If you manage to \ndo this, return to me.\n",
    "speed": 45,
    "audio": "assets/audio/act5-quests/larzuk_act5_q1_init.ogg",
    "soundId": 4468,
    "volume": 0.8235294117647058
  },
  "A5Q1SuccessfulLarzuk": {
    "text": "You're an even greater warrior than I \nexpected...Sorry for underestimating \nyou.\n \nAs a token of my appreciation, I will \ncraft sockets into an item of your \nchoosing, and from now on, you'll get \nthe best price for all my wares.\n",
    "speed": 63,
    "audio": "assets/audio/act5-quests/larzuk_act5_q1_success.ogg",
    "soundId": 4471,
    "volume": 0.8235294117647058
  },
  "A5Q2InitQualKehk": {
    "text": "My concerns have turned to my men \ntaken prisoner on the battlefield by \nBaal's demons. I hate to think what's \nhappened to them.\n \nAs you journey up the mountain, keep \nyour eyes open for my soldiers and \nbring them back to me if you can.\n",
    "speed": 58,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q2_init.ogg",
    "soundId": 4585,
    "volume": 0.8235294117647058
  },
  "A5Q2SuccessfulQualKehk": {
    "text": "Thank you for rescuing my men. They \nhave spoken well of your bravery in \nbattle. Perhaps there is hope for us \nafter all. \n \nIf you wish, you may hire some of my \nmercenaries that you saved. And \nplease...take this set of runes. I had \nbeen saving them for a socketed shield, \nbut I think you'll make better use of \nthem.\n \nBe sure to set them in the right order \nfor their fullest effect.\n",
    "speed": 51,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q2_success.ogg",
    "soundId": 4589,
    "volume": 0.8235294117647058
  },
  "A5Q3InitMalah": {
    "text": "There is a matter which I hesitate to \nshare, but I believe you are the only \none who can help me now.\n \nAnya, the young alchemist and \ndaughter to one of our slain Elders, \nhas been missing for some time. She is \na strong, crafty woman with a spirit \nlike no other.\n \nOne night, just before your arrival, I \noverheard her and Nihlathak arguing \nabout her father's death. The next \nmorning she was gone.\n \nNihlathak has his own tale as to where \nshe went and why. Don't believe him! I \nfear he is at the root of her \ndisappearance.\n \nPlease, if you can, search for Anya and \nbring her back to us. She'll know what \nto do about Nihlathak.\n",
    "speed": 43,
    "audio": "assets/audio/act5-quests/malah_act5_q3_init.ogg",
    "soundId": 4521,
    "volume": 0.8235294117647058
  },
  "A5Q3FoundAnyaMalah": {
    "text": "So! That snake Nihlathak was behind \nAnya's disappearance...and he trapped \nher with a freezing curse.\n \nHere. Take this potion to Anya and give \nit to her. That should release her.\n",
    "speed": 56,
    "audio": "assets/audio/act5-quests/malah_act5_q3_found.ogg",
    "soundId": 4520,
    "volume": 0.8235294117647058
  },
  "A5Q3SuccessfulMalah": {
    "text": "Thank you so much for bringing Anya \nback to us. I have devised this spell to \nincrease your resistances as a token of \nmy thanks. I know it isn't much, but I \nhope you find it helpful.\n \nPlease go talk to Anya. She has urgent \nnews concerning Nihlathak.\n",
    "speed": 48,
    "audio": "assets/audio/act5-quests/malah_act5_q3_success.ogg",
    "soundId": 4522,
    "volume": 0.8235294117647058
  },
  "A5Q3FoundAnyaAnya": {
    "text": "Hero. Nihlathak did this to me!\n \nIf you've come to help me, my only hope \nlies with Malah.\n \nPlease...Tell her you've found me...\n",
    "speed": 50,
    "audio": "assets/audio/act5-quests/anya_act5_q3_found.ogg",
    "soundId": 4406,
    "volume": 0.8235294117647058
  },
  "A5Q3SuccessfulAnya": {
    "text": "Thank you, hero, for rescuing me.\n \nTo show my personal gratitude, I give \nyou this. I had it custom-made for you \nby Larzuk.\n",
    "speed": 80,
    "audio": "assets/audio/act5-quests/anya_act5_q3_success.ogg",
    "soundId": 4408,
    "volume": 0.8235294117647058
  },
  "A5Q4InitAnya": {
    "text": "Nihlathak told me he struck a deal with \nBaal to protect Harrogath. In exchange \nfor the demon's mercy, the misguided \nfool plans to give Baal the Relic of the \nAncients, our most holy totem!\n \nDoing so will allow Baal to enter Mount \nArreat unchallenged by the Ancients. I \ntried to stop Nihlathak, but he \nimprisoned me in that icy tomb.\n \nNihlathak must be stopped before he \ndooms the whole world. As much as I \nwould love to strangle the life out of \nhim, I'm afraid I haven't the strength.\n \nYou must go to his lair through this \nportal I've opened, kill him, and then \nbring back the Relic of the Ancients.\n \nStop Nihlathak from destroying what we \nhave striven for eons to protect.\n",
    "speed": 43,
    "audio": "assets/audio/act5-quests/anya_act5_q4_init.ogg",
    "soundId": 4409,
    "volume": 0.8235294117647058
  },
  "A5Q4SuccessfulAnya": {
    "text": "You have stopped Nihlathak, but he \ndidn't have the Relic! He must have \nalready given it to Baal. Now, Baal will \nnot be tested when he reaches Arreat's \nsummit.\n \n...Damn Nihlathak!\n \nI do thank you for trying, though. \nPlease, allow me to honor your courage \nby magically inscribing your name onto \nan item of your choosing. It's the least \nI can do.\n",
    "speed": 55,
    "audio": "assets/audio/act5-quests/anya_act5_q4_success.ogg",
    "soundId": 4412,
    "volume": 0.8235294117647058
  },
  "A5Q5InitQualKehk": {
    "text": "Every time I hear of you, warrior, your \ndeeds become more legendary.\n \nBut take heed. You are approaching the \nvery summit of Mount Arreat. I have \nnever dared venture there. It is sacred \n-- our most holy place. The legends say \nit is guarded by the Ancient Ones, who \nblock the path of all who are unworthy.\n \nYour reputation here does not \nmatter...It will be the Ancients who \ndetermine your worthiness.\n \nGood luck.\n",
    "speed": 37,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q5_init.ogg",
    "soundId": 4597,
    "volume": 0.8235294117647058
  },
  "A5Q5SuccessfulQualKehk": {
    "text": "Besting the Ancients in battle is a \nmighty feat indeed. I hope this means \nyou're ready to battle Baal.\n",
    "speed": 75,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q5_success.ogg",
    "soundId": 4600,
    "volume": 0.8235294117647058
  },
  "A5Q6InitAncients": {
    "text": "You are a worthy hero! We augment \nyour skill and grant you entry to the \ninterior of Mount Arreat, wherein lies \nthe Worldstone.\n \nBeware. You will not be alone. Baal the \nLord of Destruction is already inside. \n \nThe Archangel Tyrael has always been \nour benefactor, but even he cannot \nhelp us now. For Baal blocks Tyrael's \nspiritual presence from entering the \nchamber of the Worldstone. Only you, \nmortal, have the power to defeat Baal \nnow.\n \nBaal threatens the Worldstone -- and \nthrough it, the mortal realm, itself. You \nmust stop him before he gains full \ncontrol of the sacred stone. With it \nunder his control, Baal could shatter \nthe boundaries between this world and \nthe Burning Hells, thus allowing the \nhordes of the Prime Evils to pour forth \ninto the mortal realm like an \nunstoppable tide!\n \nIf you are weak, the world as you know \nit could be lost forever. You must NOT \nfail!\n",
    "speed": 31,
    "audio": "assets/audio/act5-quests/ancient_act5_reward_spiel.ogg",
    "soundId": 4379,
    "volume": 0.8235294117647058
  },
  "A5Q6SuccessfulTyrael": {
    "text": "I am impressed, mortal. You have \novercome the greatest challenge this \nworld has ever faced and defeated the \nlast of the Prime Evils. However, we are \ntoo late to save the Worldstone. Baal's \ndestructive touch has corrupted it \ncompletely.\n \nGiven enough time, the Worldstone's \nenergies will drain away and the \nbarriers between the worlds will \nshatter -- the powers of Hell will flood \ninto this...Sanctuary...and eradicate \nyour people and everything you've \nlabored to build.\n \nTherefore, I must destroy the corrupted \nWorldstone before the powers of Hell \ntake root. This act will change your \nworld forever -- with consequences \neven I cannot foresee. However, it is \nthe only way to ensure mankind's \nsurvival.\n \nGo now, mortal. I have opened a portal \nthat will lead you to safety.\n \nMay the Eternal Light shine upon you \nand your descendants for what you've \ndone this day. The continued survival \nof mankind is your legacy! Above all \nelse, you have earned a rest from this \nendless battle.\n",
    "speed": 40,
    "audio": "assets/audio/act5-quests/tyrael_act5_q6_success.ogg",
    "soundId": 4611,
    "volume": 0.8235294117647058
  },
  "A5Q4SuccessfulQualKehk": {
    "text": "Nihlathak was a vile demon that shall \nfind his home among the tortured \nminions of Hell!\n \nYou battled the Darkness without fear. I \nlaud your skill and courage.\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q4_success.ogg",
    "soundId": 4596,
    "volume": 0.8235294117647058
  },
  "A5Q2SuccessfulMalah": {
    "text": "You have inspired the people in this \ntown -- not only those you rescued, but \nthose you've helped in other ways as \nwell.\n",
    "speed": 73,
    "audio": "assets/audio/act5-quests/malah_act5_q2_success.ogg",
    "soundId": 4517,
    "volume": 0.8235294117647058
  },
  "A5Q3AfterInitMalah": {
    "text": "When you talk to Nihlathak, be careful. \nThere is no telling what he will say or \ndo.\n",
    "speed": 94,
    "audio": "assets/audio/act5-quests/malah_act5_q3_after.ogg",
    "soundId": 4518,
    "volume": 0.8235294117647058
  },
  "A5Q3EarlyReturnNihlathak": {
    "text": "Look, I've told you! She's dead! If you \nknew what was good for you, you'd \nconcentrate your efforts on saving \nHarrogath -- not on lost causes like \nAnya.\n",
    "speed": 46,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q3_early.ogg",
    "soundId": 4558,
    "volume": 0.8235294117647058
  },
  "A5Q4AfterInitLarzuk": {
    "text": "Now, rescuing Anya -- that's good. \nTalking to me while Nihlathak hands \nover the Relic to Baal -- uh...that's bad!\n",
    "speed": 56,
    "audio": "assets/audio/act5-quests/larzuk_act5_q4_after.ogg",
    "soundId": 4480,
    "volume": 0.8235294117647058
  },
  "A5Q5EarlyReturnCain": {
    "text": "We have come too far to be defeated \nnow, my friend. I have seen you \ncomplete many difficult quests. Though \nthis may be your greatest trial, it is not \nbeyond your reach.\n",
    "speed": 52,
    "audio": "assets/audio/act5-quests/cain_act5_q5_early.ogg",
    "soundId": 4442,
    "volume": 0.8235294117647058
  },
  "A5Q1EarlyReturnMalah": {
    "text": "This may not be very encouraging, but \nyou have fared better than the others \nwho passed through those gates.\n \nIn regards to Shenk the Overseer, \nremember: a general is nothing without \nhis men.\n",
    "speed": 64,
    "audio": "assets/audio/act5-quests/malah_act5_q1_early.ogg",
    "soundId": 4513,
    "volume": 0.8235294117647058
  },
  "A5Q5EarlyReturnMalah": {
    "text": "Do not doubt yourself. I believe you are \nworthy to pass through the Ancients' \ngates, but you must believe, as well.\n",
    "speed": 68,
    "audio": "assets/audio/act5-quests/malah_act5_q5_early.ogg",
    "soundId": 4527,
    "volume": 0.8235294117647058
  },
  "A5Q6SuccessfulLarzuk": {
    "text": "The Ancients themselves will envy our \nsongs about you.\n \nPlease, don't forget about us! Farewell, \nmy friend.\n",
    "speed": 74,
    "audio": "assets/audio/act5-quests/larzuk_act5_q6_success.ogg",
    "soundId": 4486,
    "volume": 0.8235294117647058
  },
  "A5Q6SuccessfulAnya": {
    "text": "You have done the impossible, hero. \nYour defeat of the last of the three \nPrime Evils is a great victory for the \nLight. \n \nStrange that you say that the \nWorldstone must be destroyed. The \nprophecies said nothing about that.\n \nPerhaps all we have fought for will be \nlost...or perhaps we'll never need fight \nagain!\n",
    "speed": 53,
    "audio": "assets/audio/act5-quests/anya_act5_q6_success.ogg",
    "soundId": 4417,
    "volume": 0.8235294117647058
  },
  "A5Q2SuccessfulLarzuk": {
    "text": "Since your arrival, Cain has spoken of \nyour deeds in the Southern Kingdoms, \ndefeating both Mephisto and Diablo. At \nfirst, I scoffed at his tales, but I'm \nfinding them more believable with every \npassing day.\n",
    "speed": 55,
    "audio": "assets/audio/act5-quests/larzuk_act5_q2_success.ogg",
    "soundId": 4474,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnAnya": {
    "text": "Well, you found me on the mountain; I'm \nsure you'll find them too.\n",
    "speed": 115,
    "audio": "assets/audio/act5-quests/anya_act5_q2_early.ogg",
    "soundId": 4403,
    "volume": 0.8235294117647058
  },
  "A5Q3EarlyReturnCain": {
    "text": "Nihlathak's story does sound \nreasonable, considering what I've \nheard about Anya. However, the best \nlies are often hidden within truth.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/cain_act5_q3_early.ogg",
    "soundId": 4435,
    "volume": 0.8235294117647058
  },
  "A5Q5AfterInitQualKehk": {
    "text": "The Ancients are not our enemies. \nRemember that! They are our \nancestors -- our gods.\n",
    "speed": 63,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q5_after.ogg",
    "soundId": 4599,
    "volume": 0.8235294117647058
  },
  "A5Q6SuccessfulMalah": {
    "text": "If Tyrael says the Worldstone must be \ndestroyed, then it must. We cannot let \nBaal's corruption prevail!\n \nThe world will change, true -- but who is \nto say it isn't for the better?\n",
    "speed": 48,
    "audio": "assets/audio/act5-quests/malah_act5_q6_success.ogg",
    "soundId": 4530,
    "volume": 0.8235294117647058
  },
  "A5Q5SuccessfulAnya": {
    "text": "You stand before me a worthy hero -- \nand on you rests the last hope of our \npeople.\n \nBear it well, warrior.\n",
    "speed": 82,
    "audio": "assets/audio/act5-quests/anya_act5_q5_success.ogg",
    "soundId": 4415,
    "volume": 0.8235294117647058
  },
  "A5Q1EarlyReturnNihlathak": {
    "text": "What are you still doing here? I thought \nyou were going off to die.\n \nGo...Be quick about it.\n",
    "speed": 78,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q1_early.ogg",
    "soundId": 4552,
    "volume": 0.8235294117647058
  },
  "A5Q4EarlyReturnAnya": {
    "text": "Nihlathak is a traitor! If Baal gets the \nRelic, he shall enter the mountain and \nwreak havoc there!\n \nI cannot believe that Nihlathak would \ngive the Relic to Baal in any kind of \ntrade. He's truly insane if he believes \nthat he can deal with the Lord of \nDestruction.\n",
    "speed": 55,
    "audio": "assets/audio/act5-quests/anya_act5_q4_early.ogg",
    "soundId": 4410,
    "volume": 0.8235294117647058
  },
  "A5Q1EarlyReturnCain": {
    "text": "I understand your reluctance, but now \nis the time to strike.\n",
    "speed": 105,
    "audio": "assets/audio/act5-quests/cain_act5_q1_early.ogg",
    "soundId": 4429,
    "volume": 0.8235294117647058
  },
  "A5Q4SuccessfulMalah": {
    "text": "So, the Relic is lost. Do not dwell on \nfailures past. It is your future that \nmatters more.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/malah_act5_q4_success.ogg",
    "soundId": 4525,
    "volume": 0.8235294117647058
  },
  "A5Q6EarlyReturnAnya": {
    "text": "Baal has blocked Tyrael from entering \nthe Worldstone Chamber? This truly \nhas become a battle against Hell.\n \nWhether or not it was the Heavens' \ndecree, this is your fight now -- your \ndestiny.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/anya_act5_q6_early.ogg",
    "soundId": 4416,
    "volume": 0.8235294117647058
  },
  "A5Q4EarlyReturnMalah": {
    "text": "Nihlathak was never the kindest man. \nBut for him to betray the whole world...\n \nAhh...Where shall his soul finally rest?\n",
    "speed": 63,
    "audio": "assets/audio/act5-quests/malah_act5_q4_early.ogg",
    "soundId": 4524,
    "volume": 0.8235294117647058
  },
  "A5Q4SuccessfulCain": {
    "text": "Beware! Baal grows stronger with every \npassing moment.\n",
    "speed": 90,
    "audio": "assets/audio/act5-quests/cain_act5_q4_successl.ogg",
    "soundId": 4441,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnQualKehkMan": {
    "text": "More of my men are still alive out there. \nI am certain of it!\n \nFind them. Free them from their cages \nand bring them back to me.\n",
    "speed": 78,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q2_nthman.ogg",
    "soundId": 4588,
    "volume": 0.8235294117647058
  },
  "A5Q1EarlyReturnLarzuk": {
    "text": "What's the matter, hero? Questioning \nyour fortitude? I know we are.\n",
    "speed": 90,
    "audio": "assets/audio/act5-quests/larzuk_act5_q1_early.ogg",
    "soundId": 4469,
    "volume": 0.8235294117647058
  },
  "A5Q1AfterInitCain": {
    "text": "I believe that stopping the siege on \nHarrogath is the only way for you to \nearn the trust of these people.\n",
    "speed": 83,
    "audio": "assets/audio/act5-quests/cain_act5_q1_after.ogg",
    "soundId": 4430,
    "volume": 0.8235294117647058
  },
  "A5Q2AfterInitCain": {
    "text": "I know firsthand that captivity is a sad \nfate for a man. Find them quickly.\n",
    "speed": 74,
    "audio": "assets/audio/act5-quests/cain_act5_q2_after.ogg",
    "soundId": 4433,
    "volume": 0.8235294117647058
  },
  "A5Q3SuccessfulLarzuk": {
    "text": "I never liked Nihlathak, but I never \nsuspected that he'd betray us! I just \ncan't understand how an Elder could do \nsuch a thing.\n",
    "speed": 67,
    "audio": "assets/audio/act5-quests/larzuk_act5_q3_success.ogg",
    "soundId": 4478,
    "volume": 0.8235294117647058
  },
  "A5Q3AfterInitCain": {
    "text": "I would listen to Malah. Nihlathak \nspeaks with a venomous tongue and \nacts as if the entire weight of this town \nrests upon his shoulders.\n \nPerhaps there is more going on here \nthan we know.\n",
    "speed": 59,
    "audio": "assets/audio/act5-quests/cain_act5_q3_after.ogg",
    "soundId": 4436,
    "volume": 0.8235294117647058
  },
  "A5Q4AfterInitCain": {
    "text": "Regretfully, I know very little about this \nRelic. However, if what the others say \nis true, then Baal must not gain \npossession of it.\n \nStop Nihlathak...before all is lost.\n",
    "speed": 50,
    "audio": "assets/audio/act5-quests/cain_act5_q4_after.ogg",
    "soundId": 4440,
    "volume": 0.8235294117647058
  },
  "A5Q5AfterInitCain": {
    "text": "A test of mettle is a fitting rite of \npassage for a Barbarian hero.\n",
    "speed": 90,
    "audio": "assets/audio/act5-quests/cain_act5_q5_after.ogg",
    "soundId": 4443,
    "volume": 0.8235294117647058
  },
  "A5Q3FoundAnyaLarzuk": {
    "text": "Poor Anya! I should've known Nihlathak \nwas a traitor...\n \nIf you find him alive, kill him for me!\n",
    "speed": 80,
    "audio": "assets/audio/act5-quests/larzuk_act5_q3_found.ogg",
    "soundId": 4477,
    "volume": 0.8235294117647058
  },
  "A5Q6EarlyReturnCain": {
    "text": "Remember this. Baal once possessed Tal \nRasha, one of the most powerful of the \nancient Horadrim.\n \nYour battles with Mephisto and Diablo \nwill pale in comparison to your battle \nwith Baal.\n \nThe Lord of Destruction aided by Tal \nRasha's knowledge...The mountain \nitself will tremble when you clash.\n",
    "speed": 51,
    "audio": "assets/audio/act5-quests/cain_act5_q6_early.ogg",
    "soundId": 4445,
    "volume": 0.8235294117647058
  },
  "A5Q3EarlyReturnLarzuk": {
    "text": "As the daughter of Elder Aust, Anya is \nthe only person, besides Nihlathak, \nwho has any real knowledge of Mount \nArreat's secrets. I'd hate to see our \nfate in the hands of Nihlathak alone.\n",
    "speed": 56,
    "audio": "assets/audio/act5-quests/larzuk_act5_q3_early.ogg",
    "soundId": 4475,
    "volume": 0.8235294117647058
  },
  "A5Q3SuccessfulCain": {
    "text": "For one so young, Anya commands \ngreat respect. Now that she is here, I \nwill make it a point to talk to her about \nMount Arreat.\n \nYou should do the same.\n",
    "speed": 62,
    "audio": "assets/audio/act5-quests/cain_act5_q3_success.ogg",
    "soundId": 4438,
    "volume": 0.8235294117647058
  },
  "A5Q3FoundAnyaQualKehk": {
    "text": "The snake has slipped our grasp! While \nyou were gone, Nihlathak disappeared.\n \nI'll bet Anya knows how to track him \ndown.\n",
    "speed": 70,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q3_found.ogg",
    "soundId": 4592,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnLarzuk": {
    "text": "As a kid, I used to play soldier among \nthe barricades on the mountain. \nThere's no easy way through that maze \nof walls.\n",
    "speed": 76,
    "audio": "assets/audio/act5-quests/larzuk_act5_q2_early.ogg",
    "soundId": 4472,
    "volume": 0.8235294117647058
  },
  "A5Q2AfterInitNihlathak": {
    "text": "You have proven you can take life, \nwarrior, but can you save it as well?\n",
    "speed": 94,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q2_after.ogg",
    "soundId": 4556,
    "volume": 0.8235294117647058
  },
  "A5Q1SuccessfulMalah": {
    "text": "Oh...At last, the siege is ended. You \ntruly are an angel.\n \nI thank you.\n",
    "speed": 94,
    "audio": "assets/audio/act5-quests/malah_act5_q1_success.ogg",
    "soundId": 4514,
    "volume": 0.8235294117647058
  },
  "A5Q3SuccessfulQualKehk": {
    "text": "Your rescue of Anya was quite an \naccomplishment.\n",
    "speed": 140,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q3_success.ogg",
    "soundId": 4593,
    "volume": 0.8235294117647058
  },
  "A5Q5AfterInitMalah": {
    "text": "By reaching the summit, you cease \nbeing just a simple warrior. When you \ncome back, you will be far more.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/malah_act5_q5_after.ogg",
    "soundId": 4526,
    "volume": 0.8235294117647058
  },
  "A5Q2SuccessfulAnya": {
    "text": "I'm sure those men appreciate the \nfreedom you gave them...as much as I \ndo.\n",
    "speed": 107,
    "audio": "assets/audio/act5-quests/anya_act5_q2_success.ogg",
    "soundId": 4405,
    "volume": 0.8235294117647058
  },
  "A5Q1AfterInitLarzuk": {
    "text": "Uh...Did I mention there were catapults?\n",
    "speed": 150,
    "audio": "assets/audio/act5-quests/larzuk_act5_q1_after.ogg",
    "soundId": 4470,
    "volume": 0.8235294117647058
  },
  "A5Q4EarlyReturnCain": {
    "text": "Ohh...This is a truly horrible turn of \nevents.\n \nI know it seems you have always been \none step behind, my friend. But look at \nit this way...You have evil on the run.\n",
    "speed": 58,
    "audio": "assets/audio/act5-quests/cain_act5_q4_early.ogg",
    "soundId": 4439,
    "volume": 0.8235294117647058
  },
  "A5Q6SuccessfulCain": {
    "text": "I knew in time you would defeat Baal. \nYou have done everything you set out \nto do, my friend.\n \nEver since you rescued me from \nTristram, I have believed in you. It has \nbeen a supreme honor to aid you along \nthe way. \n \nSo...The Worldstone was corrupted by \nBaal. And now Tyrael must destroy it. \nWorry not. Through whatever lies \nahead I have faith that the Light will \nguide us both.\n \nGo, now, back to the Worldstone \nchamber, and enter the portal Tyrael \nhas opened for you.\n",
    "speed": 40,
    "audio": "assets/audio/act5-quests/cain_act5_q6_success.ogg",
    "soundId": 4446,
    "volume": 0.8235294117647058
  },
  "A5Q1SuccessfulQualKehk": {
    "text": "So...You managed to stop the siege.\n \nYou are more powerful than I gave you \ncredit for. You have rightfully earned \nmy respect.\n",
    "speed": 68,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q1_success.ogg",
    "soundId": 4584,
    "volume": 0.8235294117647058
  },
  "A5Q3EarlyReturnMalah": {
    "text": "If it were anyone else, I would assume \nher dead. However, Anya is not so \neasily beaten. I know she must be alive.\n",
    "speed": 52,
    "audio": "assets/audio/act5-quests/malah_act5_q3_early.ogg",
    "soundId": 4519,
    "volume": 0.8235294117647058
  },
  "A5Q1SuccessfulAnya": {
    "text": "I was starting to wonder how long it \nwould take you to stop those beasts.\n \nGood job.\n",
    "speed": 108,
    "audio": "assets/audio/act5-quests/anya_act5_q1_success.ogg",
    "soundId": 4402,
    "volume": 0.8235294117647058
  },
  "A5Q1EarlyReturnAnya": {
    "text": "Those demons have been out there \nsince before your arrival. Can you do \nnothing to stop them?\n \nYour task is a simple one, warrior. Find \nShenk and destroy him.\n",
    "speed": 66,
    "audio": "assets/audio/act5-quests/anya_act5_q1_early.ogg",
    "soundId": 4400,
    "volume": 0.8235294117647058
  },
  "A5Q3AfterInitLarzuk": {
    "text": "Anya is an amazing alchemist, \nespecially for her young age. As long \nas I've known her, she's never let \nanything stop her from pursuing what \nshe believed in. \n \nI wouldn't doubt that Nihlathak is \ninvolved. Ever since her father died, \nthey haven't gotten along.\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/larzuk_act5_q3_after.ogg",
    "soundId": 4476,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnCain": {
    "text": "If you are having trouble finding \nQual-Kehk's soldiers, you should talk to \nMalah. She healed those who made it \nback before. Perhaps she would have \nsome advice.\n",
    "speed": 63,
    "audio": "assets/audio/act5-quests/cain_act5_q2_early.ogg",
    "soundId": 4432,
    "volume": 0.8235294117647058
  },
  "A5Q5SuccessfulCain": {
    "text": "You have proven yourself to these \npeople. They look to you as their \nwarrior, their champion.\n",
    "speed": 67,
    "audio": "assets/audio/act5-quests/cain_act5_q5_success.ogg",
    "soundId": 4444,
    "volume": 0.8235294117647058
  },
  "A5Q4SuccessfulLarzuk": {
    "text": "Hmmm...What does Baal plan to do \ninside Mount Arreat?\n",
    "speed": 93,
    "audio": "assets/audio/act5-quests/larzuk_act5_q4_success.ogg",
    "soundId": 4481,
    "volume": 0.8235294117647058
  },
  "A5Q1AfterInitAnya": {
    "text": "You've proven your skill at rescuing fair \nmaidens...but how are you at killing \nvicious beasts?\n",
    "speed": 84,
    "audio": "assets/audio/act5-quests/anya_act5_q1_after.ogg",
    "soundId": 4401,
    "volume": 0.8235294117647058
  },
  "A5Q2AfterInitAnya": {
    "text": "If those men are being treated like I \nwas, you must find them. They won't \nsurvive much longer.\n",
    "speed": 85,
    "audio": "assets/audio/act5-quests/anya_act5_q2_after.ogg",
    "soundId": 4404,
    "volume": 0.8235294117647058
  },
  "A5Q4AfterInitAnya": {
    "text": "As noble as Nihlathak's intentions are, \nnothing can excuse his actions.\n",
    "speed": 90,
    "audio": "assets/audio/act5-quests/anya_act5_q4_after.ogg",
    "soundId": 4411,
    "volume": 0.8235294117647058
  },
  "A5Q5SuccessfulMalah": {
    "text": "I knew the Ancients would find you \nworthy of Mount Arreat's secrets. Now, \nstop Baal before he destroys all that is \nsacred.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/malah_act5_q5_success.ogg",
    "soundId": 4528,
    "volume": 0.8235294117647058
  },
  "A5Q5AfterInitAnya": {
    "text": "You wouldn't have to test yourself \nagainst the Ancients if it weren't for \nNihlathak's treachery. He was a fool \nand deserves to suffer for eternity.\n",
    "speed": 72,
    "audio": "assets/audio/act5-quests/anya_act5_q5_after.ogg",
    "soundId": 4414,
    "volume": 0.8235294117647058
  },
  "A5Q4AfterInitQualKehk": {
    "text": "I saw Nihlathak leave town just before \nyou found Anya. He must be held \naccountable for his criminal deeds.\n \nFind him and bring him back, if you can. \nLikely, he won't come willingly, and \nyou'll be forced to kill him.\n \nSo be it.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q4_after.ogg",
    "soundId": 4595,
    "volume": 0.8235294117647058
  },
  "A5Q6EarlyReturnQualKehk": {
    "text": "You have ventured to a place beyond \nlegend. You rush to face an evil few \ncan even imagine.\n \nBe careful, my friend, and may the Light \nwatch over you.\n",
    "speed": 63,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q6_early.ogg",
    "soundId": 4601,
    "volume": 0.8235294117647058
  },
  "A5Q3AfterInitQualKehk": {
    "text": "Anya's father, Aust, was our wisest \nElder. He was killed along with the \nother Elders who erected the ward that \nprotects this city. The ward has kept \nBaal's demons out of Harrogath, but at \na costly sacrifice. \n \nNihlathak, on the other hand, was the \nonly Elder to escape the demons. \nSomehow, he alone managed to find \nsanctuary, while the others died \naround him.\n \nEver since that day, Nihlathak and Anya \nhave been at odds.\n",
    "speed": 43,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q3_after.ogg",
    "soundId": 4591,
    "volume": 0.8235294117647058
  },
  "A5Q5EarlyReturnLarzuk": {
    "text": "You've walked on the burial grounds of \nour greatest ancestors. I'm not sure \nwhether I should bow before you or \nrevile you for committing sacrilege.\n \nTread lightly when you walk with gods.\n",
    "speed": 70,
    "audio": "assets/audio/act5-quests/larzuk_act5_q5_early.ogg",
    "soundId": 4482,
    "volume": 0.8235294117647058
  },
  "A5Q4EarlyReturnQualKehk": {
    "text": "My advice is to go in quick and hit hard. \nNihlathak can't be half as tough as the \nbeasts you've faced out there.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q4_early.ogg",
    "soundId": 4594,
    "volume": 0.8235294117647058
  },
  "A5Q2AfterInitMalah": {
    "text": "Qual-Kehk's men have been imprisoned \nfor some time. They are certain to be \ntired and weak.\n \nYou must protect them once you free \nthem.\n",
    "speed": 84,
    "audio": "assets/audio/act5-quests/malah_act5_q2_after.ogg",
    "soundId": 4515,
    "volume": 0.8235294117647058
  },
  "A5Q5EarlyReturnQualKehk": {
    "text": "I warned you!\n \nThe Ancients are not like the demons \nyou're accustomed to fighting.\n",
    "speed": 114,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q5_early.ogg",
    "soundId": 4598,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnQualKehk": {
    "text": "They say that discretion, not \nprocrastination, is the better part of \nvalor.\n",
    "speed": 95,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q2_early.ogg",
    "soundId": 4586,
    "volume": 0.8235294117647058
  },
  "A5Q3EarlyReturnQualKehk": {
    "text": "It seems like everyone feels Nihlathak \nplayed a part in Anya's disappearance.\n \nWhy would he do such a thing?\n",
    "speed": 81,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q3_early.ogg",
    "soundId": 4590,
    "volume": 0.8235294117647058
  },
  "A5Q5EarlyReturnAnya": {
    "text": "Look. I must apologize.\n \nI feel responsible for your current \nstruggle. If I had only stopped \nNihlathak from giving Baal the Relic, \nyou would not have to fight those \nghosts.\n",
    "speed": 71,
    "audio": "assets/audio/act5-quests/anya_act5_q5_early.ogg",
    "soundId": 4413,
    "volume": 0.8235294117647058
  },
  "A5Q2AfterInitQualKehk": {
    "text": "Those of my men fortunate enough to \nescape on their own told me that they \nwere held captive in the highlands and \nplateaus.\n",
    "speed": 85,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q2_after.ogg",
    "soundId": 4587,
    "volume": 0.8235294117647058
  },
  "A5Q1EarlyReturnQualKehk": {
    "text": "So, you still live. You're either quick or a \ncoward.\n",
    "speed": 93,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q1_early.ogg",
    "soundId": 4582,
    "volume": 0.8235294117647058
  },
  "A5Q4EarlyReturnLarzuk": {
    "text": "...What's there to talk about?\n \nKill Nihlathak!\n",
    "speed": 160,
    "audio": "assets/audio/act5-quests/larzuk_act5_q4_early.ogg",
    "soundId": 4479,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnMalah": {
    "text": "Soldiers who made it back told of a \nsystem of barricades placed among the \nmountain passes. They said that is \nwhere the prisoners are held.\n",
    "speed": 67,
    "audio": "assets/audio/act5-quests/malah_act5_q2_early.ogg",
    "soundId": 4516,
    "volume": 0.8235294117647058
  },
  "A5Q1AfterInitQualKehk": {
    "text": "About to face Shenk the Overseer and \nstop the siege, are you? You should \nask Malah to perform your last rites \nbefore you go, stranger.\n",
    "speed": 66,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q1_after.ogg",
    "soundId": 4583,
    "volume": 0.8235294117647058
  },
  "A5Q6EarlyReturnMalah": {
    "text": "You knew it would eventually come down \nto this. Kill Baal! Finish the game!\n",
    "speed": 70,
    "audio": "assets/audio/act5-quests/malah_act5_q6_early.ogg",
    "soundId": 4529,
    "volume": 0.8235294117647058
  },
  "A5Q1AfterInitMalah": {
    "text": "Qual-Kehk and his men have been \nfighting to break the siege for some \ntime. Where many have failed, you may \nsucceed.\n",
    "speed": 77,
    "audio": "assets/audio/act5-quests/malah_act5_q1_after.ogg",
    "soundId": 4512,
    "volume": 0.8235294117647058
  },
  "A5Q6EarlyReturnLarzuk": {
    "text": "I may be just an armorer, but I know \nthis...Baal plans to destroy the world \nwith the secrets contained in that \nmountain. It doesn't take a genius to \nknow he has to be stopped.\n",
    "speed": 59,
    "audio": "assets/audio/act5-quests/larzuk_act5_q6_early.ogg",
    "soundId": 4485,
    "volume": 0.8235294117647058
  },
  "A5Q5SuccessfulLarzuk": {
    "text": "The Ancients have honored you, and in \nturn, so do we. I have no remaining \ndoubts about you, now.\n",
    "speed": 82,
    "audio": "assets/audio/act5-quests/larzuk_act5_q5_success.ogg",
    "soundId": 4484,
    "volume": 0.8235294117647058
  },
  "A5Q2SuccessfulCain": {
    "text": "You've become a hero to this town, my \nfriend. The shadows have lifted ever \nsince you brought the Light to \nHarrogath.\n",
    "speed": 80,
    "audio": "assets/audio/act5-quests/cain_act5_q2_success.ogg",
    "soundId": 4434,
    "volume": 0.8235294117647058
  },
  "A5Q3AfterInitNihlathak": {
    "text": "Anya! Who have you been talking to? \nLikely it was that meddling Malah. \n \nWell, I'll tell you what really happened. \nAnya came to me for guidance, after \nreceiving a vision that her mother and \nyounger brother were trapped in the \nlands beyond the Ice Caves. She had \ndecided to go rescue them. \n \nI told her that her quest was a foolish \none and that she would be safer \nstaying within the city walls. However, \nshe is a willful girl and would not listen \nto me. \n \nThe next morning, she was gone. No \none is more distraught than I over \nlosing her. \n \nHowever, if you feel the need to be \nMalah's errand child, I won't try to stop \nyou.\n",
    "speed": 41,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q3_after.ogg",
    "soundId": 4559,
    "volume": 0.8235294117647058
  },
  "A5Q3FoundAnyaCain": {
    "text": "Goodness! Anya frozen by that fallen \nBarbarian, Nihlathak...Perhaps Malah \ncan help you where I cannot.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/cain_act5_q3_found.ogg",
    "soundId": 4437,
    "volume": 0.8235294117647058
  },
  "A5Q4AfterInitMalah": {
    "text": "My worst fear has come true. Nihlathak \nhas gone mad.\n \nYou must stop him, before he gives the \nRelic to the Lord of Destruction!\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/malah_act5_q4_after.ogg",
    "soundId": 4523,
    "volume": 0.8235294117647058
  },
  "A5Q5AfterInitLarzuk": {
    "text": "Every night, I've prayed to the Ancients \nto bring us peace...and now you must \nfight them.\n \nHuh...Who shall I pray to now, warrior?\n",
    "speed": 75,
    "audio": "assets/audio/act5-quests/larzuk_act5_q5_after.ogg",
    "soundId": 4483,
    "volume": 0.8235294117647058
  },
  "A5Q1AfterInitNihlathak": {
    "text": "After so many have died, who are you \nto think you can accomplish what our \nproud warriors could not?\n",
    "speed": 70,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q1_after.ogg",
    "soundId": 4553,
    "volume": 0.8235294117647058
  },
  "A5Q1SuccessfulNihlathak": {
    "text": "Ending the siege does not earn \nimmediate respect, outsider.\n \nRespect only comes with sacrifice -- \nsomething I'm sure you know nothing \nof.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q1_success.ogg",
    "soundId": 4554,
    "volume": 0.8235294117647058
  },
  "A5Q2SuccessfulNihlathak": {
    "text": "So. You brought the lost sheep home to \nthe shepherd. Well done.\n",
    "speed": 72,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q2_success.ogg",
    "soundId": 4557,
    "volume": 0.8235294117647058
  },
  "A5Q2EarlyReturnNihlathak": {
    "text": "Did you ever stop to think why these \ndemons are capturing Qual-Kehk's \nmen? Why they are attacking us? Have \nyou considered what Baal wants with \nthe mountain?\n \nNo. You've not. You have no idea what \nyou are dealing with.\n",
    "speed": 52,
    "audio": "assets/audio/act5-quests/nihlathak_act5_q2_early.ogg",
    "soundId": 4555,
    "volume": 0.8235294117647058
  },
  "A5Q2AfterInitLarzuk": {
    "text": "I crafted the swords and armor for \nQual-Kehk's men. They were like \nbrothers to me. I can't imagine the pain \nthey must be suffering.\n \nSave them if you can!\n",
    "speed": 73,
    "audio": "assets/audio/act5-quests/larzuk_act5_q2_after.ogg",
    "soundId": 4473,
    "volume": 0.8235294117647058
  },
  "A5Q6SuccessfulQualKehk": {
    "text": "The destruction of the Worldstone does \nnot bode well for our world. But I'll try \nnot to worry...\n \nAfter all, we have warriors like you \nfighting for us and for the Light.\n \nFarewell!\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/qualkehk_act5_q6_success.ogg",
    "soundId": 4602,
    "volume": 0.8235294117647058
  },
  "A5Q1SuccessfulCain": {
    "text": "Those catapults were like nothing I have \never seen before. You have prevailed \nagainst Shenk, my friend, but Baal is \nstill far ahead of you.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/cain_act5_q1_success.ogg",
    "soundId": 4431,
    "volume": 0.8235294117647058
  },
  "NihlathakAct5IntroNecGossip1": {
    "text": "Ahhh, a Necromancer.\n \nWhile I admire your courage in seeking \nout the darker side of magic, we really \nhave little need of your skills. The \nbattle will turn soon enough without \nyour meddling. \n \nYet, I should have expected to see your \nkind here. You are like a moth to the \nflame -- drawn to all this death. It \nfeeds you in more ways than one, does \nit not?\n",
    "speed": 45,
    "audio": "assets/audio/act5-quests/nihlathak_act5_intro_nec.ogg",
    "soundId": 4551,
    "volume": 0.8235294117647058,
    "cls": 2
  },
  "CainAct5Gossip10": {
    "text": "It is my belief that the Soulstones are at \nthe center of this conflict. If only that \nfool Marius had not intervened, Baal \nwould still be imprisoned within Tal \nRasha.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_10.ogg",
    "soundId": 4427,
    "volume": 0.8235294117647058
  },
  "QualKehkAct5IntroPalGossip1": {
    "text": "A Paladin! I have long heard of your \npeople.\n \nAs a young warrior I even considered \nthe pilgrimage to Kurast. But I was \nyounger then and foolish. My place has \nalways been here -- protecting \nHarrogath, and Mount Arreat with it.\n \nI am Qual-Kehk, the Senior Man-At-Arms \nof Harrogath.\n \nYou have the look of a warrior...An \nextra soldier will be useful. But don't \nexpect anyone to mourn if you get \nyourself killed. \n \nBaal is true to his namesake. He has \nravaged through our lands like a \nmerciless plague.\n \nThe protective ward laid down by our \nlost Elders helps hold the evil at bay, \nbut Baal's siege has taken its toll all \nthe same.\n \nMost of my men are now dead. Others \nare trapped in the mountain passes.\n \nBut I swear we are not beaten yet! We \nwill fight to the end to protect this \nmountain!\n",
    "speed": 42,
    "audio": "assets/audio/act5-quests/qualkehk_act5_intro_pal.ogg",
    "soundId": 4581,
    "volume": 0.8235294117647058,
    "cls": 3
  },
  "NihlathakAct5IntroGossip1": {
    "text": "Well, well. The siege has everything in \nshort supply...except fools. \n \nWhy would you seek this place, \nstranger? Are you a vulture come to \nloot the bodies of our fallen warriors? \n \nRegardless, this is no place to make a \nname for yourself. The mountain is \nours to protect. It is only a matter of \ntime before Hell's legions are routed.\n",
    "speed": 43,
    "audio": "assets/audio/act5-quests/nihlathak_act5_intro.ogg",
    "soundId": 4549,
    "volume": 0.8235294117647058
  },
  "NihlathakAct5IntroAssGossip1": {
    "text": "Well, well...An Assassin!\n \nHeh, heh...While I am sure we are all \ngrateful for your presence in our \ntroubled town, you need not have made \nthe journey.\n \nI can personally say that your skills are \nnot required here. You would serve \nyour clan better elsewhere.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/nihlathak_act5_intro_ass.ogg",
    "soundId": 4550,
    "volume": 0.8235294117647058,
    "cls": 6
  },
  "MalahAct5IntroGossip1": {
    "text": "I, Malah, welcome you to Harrogath, \nthe last stronghold of Order on Mount \nArreat. You have come to the right \nplace if you intend to defeat Baal the \nLord of Destruction.\n \nBaal has laid waste to our mountain \nand its denizens. His minions continue \nto attack our town, while Qual-Kehk \nand his men have proven helpless to \nstop them. Baal is still out on the \nmountain looking for something -- but I \nknow not what. \n \nAll of the Elders, save Nihlathak, \nsacrificed themselves to place a \nprotective ward around Harrogath.\n \nSome of us here, certainly Nihlathak, do \nnot appreciate your presence. We are a \nproud people, and it is not easy for us \nto accept aid. I, however, am glad you \nare here.\n \nIf you need healing or a potion, please \ncome to me. See Larzuk for weapons, \narmor, and repairs. Nihlathak, despite \nhis disposition, may be of some \nassistance with other wares. Finally, \nQual-Kehk, our Man-At-Arms, leads \nHarrogath's remaining forces against \nBaal.\n",
    "speed": 35,
    "audio": "assets/audio/act5-quests/malah_act5_intro.ogg",
    "soundId": 4509,
    "volume": 0.8235294117647058
  },
  "QualKehkAct5IntroGossip1": {
    "text": "I am Qual-Kehk, the Senior Man-At-Arms \nof Harrogath.\n \nYou have the look of a warrior...An \nextra soldier will be useful. But don't \nexpect anyone to mourn if you get \nyourself killed. \n \nBaal is true to his namesake. He has \nravaged through our lands like a \nmerciless plague.\n \nThe protective ward laid down by our \nlost Elders helps hold the evil at bay, \nbut Baal's siege has taken its toll all \nthe same.\n \nMost of my men are now dead. Others \nare trapped in the mountain passes.\n \nBut I swear we are not beaten yet! We \nwill fight to the end to protect this \nmountain!\n",
    "speed": 45,
    "audio": "assets/audio/act5-quests/qualkehk_act5_intro.ogg",
    "soundId": 4579,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip1": {
    "text": "If you're looking for cases of \ntreacherous magic, Assassin, take a \nhard look at Larzuk. He was the only \none in town who escaped the Red Fever \nlast spring. He claimed his good \nfortune was due to 'hand washing' \nbefore meals.\n \nHmmm...Very suspicious...\n",
    "speed": 49,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_ass.ogg",
    "soundId": 4548,
    "volume": 0.8235294117647058,
    "cls": 6
  },
  "NihlathakGossip2": {
    "text": "Why would you seek this place, \nstranger? Are you a vulture come to \nloot the bodies of our fallen warriors? \n \nRegardless, this is no place to make a \nname for yourself. The mountain is \nours to protect. It is only a matter of \ntime before Hell's legions are routed.\n",
    "speed": 48,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_nec.ogg",
    "soundId": 4547,
    "volume": 0.8235294117647058,
    "cls": 2
  },
  "NihlathakGossip3": {
    "text": "Qual-Kehk is useless. He has blindly \nsent our warriors to their deaths, \nassuming Baal's legions would fight as \nmen do. Of course, everyone knows \nthey do not.\n",
    "speed": 67,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_1.ogg",
    "soundId": 4540,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip4": {
    "text": "The demon hordes have grown powerful \nbeyond measure, aided by our foolish \nmistakes. But I may have found a way \nto correct those mistakes...\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_2.ogg",
    "soundId": 4541,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip5": {
    "text": "Oh yes...I remember our warriors as \nchildren. Malah would set their broken \nbones and give them powders for their \nfevers. Now, they return to her with \nwounds that will never heal.\n \nI am tired...Please...leave me.\n",
    "speed": 37,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_3.ogg",
    "soundId": 4542,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip6": {
    "text": "If you have nothing useful for me, be on \nyour way!\n",
    "speed": 133,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_4.ogg",
    "soundId": 4543,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip7": {
    "text": "Anya's father was my good friend. \nThere are so many to mourn...I have \nno time for you!\n",
    "speed": 81,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_5.ogg",
    "soundId": 4544,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip8": {
    "text": "I have long been criticized, but \nespecially of late -- since the deaths of \nmy fellow Elders. Through it all, I have \nlearned one thing. Each man must do \nwhat's right, no matter what others \nmay think.\n",
    "speed": 53,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_6.ogg",
    "soundId": 4545,
    "volume": 0.8235294117647058
  },
  "NihlathakGossip9": {
    "text": "The Council of Elders always believed \nitself prepared for the coming of the \nThree. Obviously, we were not prepared \nenough.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/nihlathak_act5_gossip_7.ogg",
    "soundId": 4546,
    "volume": 0.8235294117647058
  },
  "AnyaGossip1": {
    "text": "Now that the Elders are all dead, I don't \nknow who will guide our people through \nthis dark time. I was to be next in line \nafter my father, but this burden is too \ngreat for me to shoulder alone. \n \nWe are a people of strong blood. I shall \ndo what I can and let fate do the rest.\n",
    "speed": 45,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_1.ogg",
    "soundId": 4389,
    "volume": 0.8235294117647058
  },
  "AnyaGossip2": {
    "text": "Baal's minions are not to be trifled with. \nIn their bloodlust they will sacrifice \nthemselves to destroy you.\n",
    "speed": 82,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_2.ogg",
    "soundId": 4390,
    "volume": 0.8235294117647058
  },
  "AnyaGossip3": {
    "text": "Many outsiders believe that the \nfantastic stories about our ancestors, \nthe Ancients, are but fables. However, I \nbelieve that the Ancients were more \nthan human -- that mankind has fallen \nfrom what it once was.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_3.ogg",
    "soundId": 4391,
    "volume": 0.8235294117647058
  },
  "AnyaGossip4": {
    "text": "When I was a child, the Elders told us \nstories about the mountain and its \npower...and how the Barbarian people \nare bound to it as protectors.\n \nBaal is not just taking our land -- with \nevery step he takes up the mountain, \nhe takes a part of who we are as a \npeople.\n",
    "speed": 58,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_4.ogg",
    "soundId": 4392,
    "volume": 0.8235294117647058
  },
  "AnyaGossip5": {
    "text": "I am truly glad you are here, warrior. \nPerhaps things would be different now \nif we had asked for assistance from \nthe neighboring kingdoms.\n \nOur foolish, foolish pride...\n",
    "speed": 72,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_5.ogg",
    "soundId": 4393,
    "volume": 0.8235294117647058
  },
  "AnyaGossip6": {
    "text": "My father, Aust, was among those \nElders wise enough to see that we \nwould need outside help to deal with \nBaal's legions. He believed that this \nconflict would affect the entire world, \nnot just our homeland. He said that \nMount Arreat is as necessary to the \nworld's survival as food and water is to \nour own.\n \nI believe this to be true.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_6.ogg",
    "soundId": 4394,
    "volume": 0.8235294117647058
  },
  "AnyaGossip7": {
    "text": "Qual-Kehk's confidence in his abilities \nonce bordered on arrogance, but in the \nearly days of the siege, he was \nhumbled by Baal. While he saved us \nfrom immediate destruction, a third of \nour warriors were lost.\n \nNone felt those losses more than he. \nThough he may not admit it, your \npresence gives him hope, warrior.\n",
    "speed": 50,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_7.ogg",
    "soundId": 4395,
    "volume": 0.8235294117647058
  },
  "AnyaGossip8": {
    "text": "If Larzuk could sing or dance half as \nwell as he smiths, he'd be married by \nnow.\n \n...Just look at those shoulders.\n",
    "speed": 78,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_8.ogg",
    "soundId": 4396,
    "volume": 0.8235294117647058
  },
  "AnyaGossip9": {
    "text": "Nihlathak was the last of our Elders, \nwhose charge it was to safeguard the \nmountain. He alone tried to guide us \nthrough the most desperate time in our \nhistory -- but he was just as helpless as \nthe rest of us.\n \nI cannot forgive his betrayal, but I can \nlearn from it.\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_9.ogg",
    "soundId": 4397,
    "volume": 0.8235294117647058
  },
  "CainAct5IntroGossip1": {
    "text": "I am amazed to find this place so \nuntouched. Everything else in the path \nof Baal the Lord of Destruction lies in \nruin. \n \nThese Barbarians must indeed be the \nlegendary guardians of Mount Arreat. \nThey are a proud, hardy people. Don't \nexpect to be greeted warmly -- \nstrangers here rarely are.\n \nPerhaps I can gain their trust. I'll spend \nsome time with the townsfolk and try \nto understand them better. I'll let you \nknow what I discover.\n",
    "speed": 39,
    "audio": "assets/audio/act5-quests/cain_act5_intro.ogg",
    "soundId": 4428,
    "volume": 0.8235294117647058
  },
  "QualKehkAct5IntroDruGossip1": {
    "text": "A Druid in Harrogath! Have things truly \ncome to this?\n \nAfter the Mage Wars, I assumed Druids \nwould never be seen in Harrogath \nagain. You take a big chance coming \nhere! \n \nTo be honest, I have never been \ncomfortable with your shape-shifting \nkind, but I do respect your search for \nbalance and peace. So, if you trust us \nenough to enter our gates, I trust you \nenough to let you stay.\n \nI am Qual-Kehk, the Senior Man-At-Arms \nof Harrogath.\n \nYou have the look of a warrior...An \nextra soldier will be useful. But don't \nexpect anyone to mourn if you get \nyourself killed. \n \nBaal is true to his namesake. He has \nravaged through our lands like a \nmerciless plague.\n \nThe protective ward laid down by our \nlost Elders helps hold the evil at bay, \nbut Baal's siege has taken its toll all \nthe same.\n \nMost of my men are now dead. Others \nare trapped in the mountain passes.\n \nBut I swear we are not beaten yet! We \nwill fight to the end to protect this \nmountain!\n",
    "speed": 42,
    "audio": "assets/audio/act5-quests/qualkehk_act5_intro_dru.ogg",
    "soundId": 4580,
    "volume": 0.8235294117647058,
    "cls": 5
  },
  "AnyaGossip10": {
    "text": "Our people believe that the Ancients \nprotecting Mount Arreat have the \npower to stop Baal. Unfortunately, the \nLord of Destruction has shown great \npower to undermine our faith.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/anya_act5_gossip_10.ogg",
    "soundId": 4398,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip1": {
    "text": "It would be an honor to have a warrior \nof the Light fighting side-by-side with \nmy men.\n \nI can see your faith gives you great \nstrength, Paladin, but don't expect it to \nkeep you out of harm's way.\n",
    "speed": 67,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_pal.ogg",
    "soundId": 4578,
    "volume": 0.8235294117647058,
    "cls": 3
  },
  "QualKehkGossip2": {
    "text": "Harrogath has great need of your \npowers, noble Druid. However, in the \nface of this supernatural onslaught, \nare your natural powers up to the \ntask?\n",
    "speed": 61,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_dru.ogg",
    "soundId": 4577,
    "volume": 0.8235294117647058,
    "cls": 5
  },
  "QualKehkGossip3": {
    "text": "The death of Malah's son was a great \ntragedy. He was our finest archer.\n \nWhile leading a successful campaign \nagainst Baal's forces, he was impaled \non a demon's spear. The wound was \nsuch that...Well, even Malah herself \nacknowledges that quick death was a \nblessing.\n",
    "speed": 44,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_1.ogg",
    "soundId": 4570,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip4": {
    "text": "We have lost many well-trained warriors \nto Baal's siege machines. Their range is \ngreat. Though, they are vulnerable if \nyou close the distance quickly enough.\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_2.ogg",
    "soundId": 4571,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip5": {
    "text": "Baal's legions seem countless, but \nslaying their commanders takes some \nof the fight out of them.\n",
    "speed": 96,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_3.ogg",
    "soundId": 4572,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip6": {
    "text": "Early on, parties of our best scouts \nwere ambushed by demons that \nspawned from the very air around \nthem. Survivors often mentioned a \nstrange creature floating in the \ndistance.\n \nPerhaps taking it down could prevent \nsome nasty surprises.\n",
    "speed": 58,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_4.ogg",
    "soundId": 4573,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip7": {
    "text": "This is unlike any battle I have ever \nfought. While we ration food and \nwater, the demon hordes feast nightly \non the flesh and blood of our dead.\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_5.ogg",
    "soundId": 4574,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip8": {
    "text": "Larzuk is a talented blacksmith, but his \nhead is full of some strange ideas. \n \nJust the other day he came to me with a \nplan to break the siege. He wanted to \nfill large pipes with exploding powders \nand steel balls, then...Well, like I said, \nstrange.\n",
    "speed": 48,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_6.ogg",
    "soundId": 4575,
    "volume": 0.8235294117647058
  },
  "QualKehkGossip9": {
    "text": "Our Elders were wise leaders in more \npeaceful times, but now the survival of \nour people has fallen to me. My men \nand I will fight to the death, but there's \nno way to ensure the outcome.\n \nI used to believe that nothing could \nbreak through our guard and assault \nthe holy mountain. I know now that I \nwas horribly mistaken.\n",
    "speed": 46,
    "audio": "assets/audio/act5-quests/qualkehk_act5_gossip_7.ogg",
    "soundId": 4576,
    "volume": 0.8235294117647058
  },
  "AnyaAct5IntroGossip1": {
    "text": "You have proven yourself a true hero to \nme and my people.\n \nThese are dark times, warrior. I hope \nyou can bring an end to Baal's reign of \ndestruction. \n \nOur Council of Elders is gone -- my \nfather, Aust, among them. The one \nthing that keeps us from total despair \nis the promise of vengeance against \nBaal.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/anya_act5_intro.ogg",
    "soundId": 4399,
    "volume": 0.8235294117647058
  },
  "LarzukGossip10": {
    "text": "Just so you know...The gold you pay me \ndoesn't line my pockets. Much of it \ngoes to buy the raw metal I need to \nmelt down for weapons and armor. The \nrest -- well, all I can spare -- goes to \nMalah and Qual-Kehk for other \nsupplies.\n",
    "speed": 56,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_8.ogg",
    "soundId": 4463,
    "volume": 0.8235294117647058
  },
  "LarzukGossip1": {
    "text": "I've heard that you Amazons excel at \nkilling from a distance. From what I've \nseen, that's the best way to deal with \nHell's minions. \n \nAre all of your kind so...big?\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_amazon1.ogg",
    "soundId": 4464,
    "volume": 0.8235294117647058,
    "cls": 0
  },
  "LarzukGossip2": {
    "text": "Why did you ever leave your beautiful \nislands to come to this frozen \nbattleground? Perhaps if we both \nsurvive this, we'll travel back there \ntogether.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_amazon2.ogg",
    "soundId": 4465,
    "volume": 0.8235294117647058,
    "cls": 0
  },
  "LarzukGossip3": {
    "text": "Has that infernal howling been keeping \nyou awake at night, too? Some think \nit's the howling of animals, but those \nsounds don't come from any beast I've \never known.\n",
    "speed": 75,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_1.ogg",
    "soundId": 4456,
    "volume": 0.8235294117647058
  },
  "LarzukGossip4": {
    "text": "Demonic forces have been using our \nown towers and barricades against us. \nYou know, it would be wise to cut the \ndemons down in the open before they \ncan mount those fortifications.\n",
    "speed": 69,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_2.ogg",
    "soundId": 4457,
    "volume": 0.8235294117647058
  },
  "LarzukGossip5": {
    "text": "Nihlathak's despair is infectious -- and \nhis behavior does not befit an Elder of \nhis stature. I think we'd be better off \nwithout him.\n",
    "speed": 70,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_3.ogg",
    "soundId": 4458,
    "volume": 0.8235294117647058
  },
  "LarzukGossip6": {
    "text": "I've offered Qual-Kehk my ideas on how \nto break the siege, but he dismisses \nthem. Is it because I lack scars of \nbattle, or does he think I'm a couple \narrows short of a quiver?\n",
    "speed": 63,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_4.ogg",
    "soundId": 4459,
    "volume": 0.8235294117647058
  },
  "LarzukGossip7": {
    "text": "Legend has it that the top of Mount \nArreat is guarded by the spirits of our \nancestors. Though our people are \nforbidden to climb to the mountain's \nsummit, some foreign travelers have \nmade the attempt.\n \nNone have ever returned.\n",
    "speed": 64,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_5.ogg",
    "soundId": 4460,
    "volume": 0.8235294117647058
  },
  "LarzukGossip8": {
    "text": "This is a lively town during our victory \ncelebrations. We Barbarians train long \nand hard from childhood to become \nwarriors, and we celebrate with equal \nfervor.\n \nYou didn't happen to bring along any \nale to trade?\n",
    "speed": 66,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_6.ogg",
    "soundId": 4461,
    "volume": 0.8235294117647058
  },
  "LarzukGossip9": {
    "text": "Every day, one of my friends dies \nfighting outside the town walls, while I \ntend my anvil here unscathed. If only \nwe didn't need weapons so badly, I \ncould be out doing my share of the \nfighting. \n \nGood luck to you, warrior.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/larzuk_act5_gossip_7.ogg",
    "soundId": 4462,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip1": {
    "text": "With hellspawn, size is no measure of \ntheir threat. Demons half the size of \nmen can kill with a gesture, while \nhellish pack animals trample any who \nstand in their way.\n",
    "speed": 52,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_1.ogg",
    "soundId": 4418,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip2": {
    "text": "Though these Barbarians are known \nthroughout the kingdoms as ferocious \nfighters, they are also capable of great \ncompassion.\n \nThey have trained throughout history \nfor a battle their legends foretell will \ndecide the fate of the world.\n",
    "speed": 55,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_2.ogg",
    "soundId": 4419,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip3": {
    "text": "The angel Tyrael has watched over the \nguardians of Arreat throughout \nhistory. I do not believe that Baal and \nTyrael have come to fight over a paltry \nfew souls.\n \nThey are here to settle a conflict as old \nas time itself.\n",
    "speed": 55,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_3.ogg",
    "soundId": 4420,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip4": {
    "text": "During my time with the Horadrim, we \noften debated the nature of Mount \nArreat.\n \nWe knew that the Barbarian clans \nzealously guarded the mountain as \ntheir sacred duty. However, many \ndismissed their zeal as simple \nsuperstition...combined with an inborn \nhostility toward outsiders.\n \nThose Horadrim who trekked up Arreat \nwere never heard from again...Still, I \ndo not believe they died at the hands of \nBarbarians.\n",
    "speed": 44,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_4.ogg",
    "soundId": 4421,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip5": {
    "text": "All users of the magical arts know of \nMount Arreat, but few understand its \ntrue nature. It is the nexus of an \nunfathomable magic.\n \nIt bodes ill that the Lord of Destruction \nraces to its summit with such purpose. \nI fear for the whole world should Baal \ngain what he seeks.\n",
    "speed": 41,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_5.ogg",
    "soundId": 4422,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip6": {
    "text": "I have spent decades trying to \nunderstand the forces at work in this \nworld. But in the face of all that is \ntranspiring, I realize how meager my \nknowledge is.\n \nI will be of assistance where I can, my \nfriend.\n",
    "speed": 59,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_6.ogg",
    "soundId": 4423,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip7": {
    "text": "Though the Elder Council of Harrogath \nis gone, there are many capable young \nleaders to take their place.\n \nAnya certainly has enough courage and \nintelligence to lead them all, if they can \nsurvive this catastrophe.\n",
    "speed": 54,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_7.ogg",
    "soundId": 4424,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip8": {
    "text": "Ah, Anya. Such a fine example of \nfeminine strength...\n \nShe reminds me of the Zakarum \npriestesses I knew in my youth. They \ndon't take vows of chastity, you know.\n",
    "speed": 53,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_8.ogg",
    "soundId": 4425,
    "volume": 0.8235294117647058
  },
  "CainAct5Gossip9": {
    "text": "It is fortunate that this town has such a \ntalented smith.\n \nThe quality of Larzuk's work surely \ncomplements your skills. In fact, he \nwould have been quite welcome \namongst the Horadrim.\n",
    "speed": 65,
    "audio": "assets/audio/act5-quests/cain_act5_gossip_9.ogg",
    "soundId": 4426,
    "volume": 0.8235294117647058
  },
  "LarzukAct5IntroGossip1": {
    "text": "I am Larzuk, the armorer. My ancestors \nwere some of the finest craftsmen in \nHarrogath. \n \nRegretfully, my supplies run lower with \nevery passing day, yet the demons \nbeyond the walls have not weakened. \n \nI fear the time is near when I must put \ndown my hammer and take up a sword, \ninstead.\n",
    "speed": 55,
    "audio": "assets/audio/act5-quests/larzuk_act5_intro.ogg",
    "soundId": 4466,
    "volume": 0.8235294117647058
  },
  "AncientsAct5IntroGossip1": {
    "text": "We are the spirits of the Nephalem, the \nAncient Ones. We have been chosen to \nguard sacred Mount Arreat, wherein \nthe Worldstone rests. Few are worthy \nto stand in its presence; fewer still can \ncomprehend its true purpose.\n \nBefore you enter, you must defeat us.\n",
    "speed": 35,
    "audio": "assets/audio/act5-quests/ancient_act5_intro.ogg",
    "soundId": 4378,
    "volume": 0.8235294117647058
  },
  "MalahGossip1": {
    "text": "I'm aware of the amazing magical \npowers a Sorceress can channel. If we \nsurvive Baal's wrath, I would be most \nhonored if you could demonstrate and \nperhaps teach me something of what \nyou know. \n \nI may be old, but I'm not dead.\n",
    "speed": 53,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_sor.ogg",
    "soundId": 4508,
    "volume": 0.8235294117647058,
    "cls": 1
  },
  "MalahGossip2": {
    "text": "I know you and my son, Bannuk, did not \npart on the best of terms. He did not \nunderstand the wanderlust that drove \nyou to leave your homeland. However, \neven though Bannuk could never admit \nit to me, as he grew older I could see \nthat same desire in his eyes.\n \nOh...It's a pity I didn't encourage him to \ngo with you. He might still be alive \ntoday.\n",
    "speed": 42,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_bar.ogg",
    "soundId": 4507,
    "volume": 0.8235294117647058,
    "cls": 4
  },
  "MalahGossip3": {
    "text": "Though once considered shelter by our \npeople, the Ice Caves offer no refuge \nfrom the dark horde. There are \ncreatures there that will freeze your \nheart before feasting upon it.\n",
    "speed": 57,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_1.ogg",
    "soundId": 4496,
    "volume": 0.8235294117647058
  },
  "MalahGossip4": {
    "text": "On the battlefield, turning your back on \neven the dead is unwise.\n",
    "speed": 107,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_2.ogg",
    "soundId": 4497,
    "volume": 0.8235294117647058
  },
  "MalahGossip5": {
    "text": "This battle plays mind tricks on our \nwarriors. Those fortunate enough to \nhave returned from the mountainside \nclaim to have seen angels in flight.\n \nFly they might, but that certainly does \nnot make them angels.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_3.ogg",
    "soundId": 4498,
    "volume": 0.8235294117647058
  },
  "MalahGossip6": {
    "text": "Perhaps you have heard the accounts \nof my son's horrible death at the hands \nof Baal's minions. He was my last living \nchild...\n \nThe oath of compassion I have taken as \na healer extends only to humankind.\n \nCut them down, warrior. All of them!\n",
    "speed": 53,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_4.ogg",
    "soundId": 4499,
    "volume": 0.8235294117647058
  },
  "MalahGossip7": {
    "text": "The catapults are infernal machines \nmade of demon flesh fused with steel.\n \nBe wary of them.\n",
    "speed": 78,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_5.ogg",
    "soundId": 4500,
    "volume": 0.8235294117647058
  },
  "MalahGossip8": {
    "text": "Qual-Kehk is a worthy leader, but the \nlosses have borne heavily upon him. He \nis only impatient because he judges the \nworth of a warrior by action, not \nwords.\n \nYou must prove yourself worthy of his \ntrust.\n",
    "speed": 60,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_6.ogg",
    "soundId": 4501,
    "volume": 0.8235294117647058
  },
  "MalahGossip9": {
    "text": "Larzuk possesses a good soul, but at \ntimes his mind seems quite unsound. \n \nHe once asked me for twenty of my \nfinest sheepskins. He said he would fill \nthem with hot air and float like a cloud \nabove the battlefield to spy on Baal's \nlegions! \n \nI worry the siege has driven him mad.\n",
    "speed": 52,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_7.ogg",
    "soundId": 4502,
    "volume": 0.8235294117647058
  },
  "LarzukAct5IntroAmaGossip1": {
    "text": "So, you're an Amazon. I have heard \nrumors about your kind. Your unusual \nweapons could prove a challenge to my \nskills, but I'm prepared to meet it.\n \nI am Larzuk, the armorer. My ancestors \nwere some of the finest craftsmen in \nHarrogath. Regretfully, my supplies run \nlower with every passing day, yet the \ndemons beyond the walls have not \nweakened. I fear the time is near when \nI must put down my hammer and take \nup a sword, instead.\n",
    "speed": 42,
    "audio": "assets/audio/act5-quests/larzuk_act5_intro_amazon.ogg",
    "soundId": 4467,
    "volume": 0.8235294117647058,
    "cls": 0
  },
  "MalahAct5IntroBarGossip1": {
    "text": "You have traveled far only to return \nhome to us, Barbarian. Ohh...Much has \nhappened in Harrogath since you left. \nOur homeland is hardly recognizable \nwith so much evil about.\n \nYet, I've managed to survive so far. \nYou've seen your share of suffering as \nwell, I'm sure. Seeing you again -- alive \n-- does my heart good. I shall pray that \nyou can help us out of this hell.\n \nBaal has laid waste to our mountain \nand its denizens. His minions continue \nto attack our town, while Qual-Kehk \nand his men have proven helpless to \nstop them. Baal is still out on the \nmountain looking for something -- but I \nknow not what.\n \nNihlathak is the last survivor of the \nCouncil of Elders, but I'm afraid he has \nnot been himself lately. The other \nElders sacrificed themselves to place a \nprotective ward around Harrogath. If \nNihlathak is curt with you, it is because \nhe feels responsible for our situation. \nHe does not relish sending more of our \npeople out to die.\n \nSo much has changed since you left \nthat I see little hope for us in this life.\n \nIf you need healing or a potion, please \ncome to me. See Larzuk for weapons, \narmor, and repairs. Nihlathak, despite \nhis disposition, may be of some \nassistance with other wares. Finally, \nQual-Kehk, our Man-At-Arms, leads \nHarrogath's remaining forces against \nBaal.\n",
    "speed": 34,
    "audio": "assets/audio/act5-quests/malah_act5_intro_bar.ogg",
    "soundId": 4510,
    "volume": 0.8235294117647058,
    "cls": 4
  },
  "MalahGossip10": {
    "text": "Be cautious, warrior.\n \nThough I am an experienced healer, \nresurrection is beyond my powers.\n",
    "speed": 90,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_8.ogg",
    "soundId": 4503,
    "volume": 0.8235294117647058
  },
  "MalahGossip11": {
    "text": "I pray for the day when the fields are \ncovered in snow unstained by the blood \nof our own. Perhaps that day will come \nsoon...Perhaps never...\n \nOh...But I forget myself. How may I aid \nyour quest?\n",
    "speed": 53,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_9.ogg",
    "soundId": 4504,
    "volume": 0.8235294117647058
  },
  "MalahGossip12": {
    "text": "Your gold is most helpful. Medical \nsupplies for our wounded are scarce \nand very expensive.\n \nWhen we can find a supplier, oh, we \nmust pay dearly for what we need.\n",
    "speed": 64,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_10.ogg",
    "soundId": 4505,
    "volume": 0.8235294117647058
  },
  "MalahGossip13": {
    "text": "With the exception of Qual-Kehk, the \ntownspeople do not see what I see -- \nthe massacre we face.\n \nOur bravest, strongest heroes hobble \nback to me begging for help. I do what \nI can -- healing and bandaging some, \npreparing the others for what lies \nbeyond.\n",
    "speed": 44,
    "audio": "assets/audio/act5-quests/malah_act5_gossip_11.ogg",
    "soundId": 4506,
    "volume": 0.8235294117647058
  },
  "MalahAct5IntroSorGossip1": {
    "text": "A Sorceress...Here in Harrogath?\n \nThere was a time, child, when I thought \nI was destined to follow your kind's \npath. However, my powers never \ndeveloped beyond the simplest of \nspells. Although I can heal almost any \nwound with time and energy, there is \nlittle I can do to help against Baal.\n \nBut enough of that...I spend too much \ntime in reflection and have forgotten \nmy manners.\n \nI, Malah, welcome you to Harrogath, \nthe last stronghold of Order on Mount \nArreat. You have come to the right \nplace, if you intend to defeat Baal the \nLord of Destruction.\n \nBaal has laid waste to our mountain \nand its denizens. His minions continue \nto attack our town, while Qual-Kehk \nand his men have proven helpless to \nstop them. Baal is still out on the \nmountain looking for something -- but I \nknow not what. \n \nAll of the Elders, save Nihlathak, \nsacrificed themselves to place a \nprotective ward around Harrogath.\n \nSome of us here, certainly Nihlathak, do \nnot appreciate your presence. We are a \nproud people, and it is not easy for us \nto accept aid. I, however, am glad you \nare here.\n \nIf you need healing or a potion, please \ncome to me. See Larzuk for weapons, \narmor, and repairs. Nihlathak, despite \nhis disposition, may be of some \nassistance with other wares. Finally, \nQual-Kehk, our Man-At-Arms, leads \nHarrogath's remaining forces against \nBaal.\n",
    "speed": 36,
    "audio": "assets/audio/act5-quests/malah_act5_intro_sor.ogg",
    "soundId": 4511,
    "volume": 0.8235294117647058,
    "cls": 1
  }
};
const ACT5_MERCENARIES=[{"Hireling": "Barbarian", "SubType": "1hs-Normal", "Version": "100", "Id": "24", "Class": "561", "Act": "5", "Difficulty": "1", "Level": "28", "Seller": "515", "NameFirst": "MercX101", "NameLast": "MercX167", "Gold": "9000", "Exp/Lvl": "120", "HP": "288", "HP/Lvl": "18", "Defense": "180", "Def/Lvl": "10", "Str": "101", "Str/Lvl": "15", "Dex": "63", "Dex/Lvl": "10", "AR": "150", "AR/Lvl": "20", "Share": "1", "Dmg-Min": "16", "Dmg-Max": "20", "Dmg/Lvl": "6", "Resist": "56", "Resist/Lvl": "7", "WType1": "swor", "WType2": "", "HireDesc": "", "DefaultChance": "50", "Skill1": "Bash", "Mode1": "5", "Chance1": "15", "ChancePerLvl1": "0", "Level1": "4", "LvlPerLvl1": "10", "Skill2": "Stun", "Mode2": "5", "Chance2": "15", "ChancePerLvl2": "0", "Level2": "3", "LvlPerLvl2": "8", "Skill3": "", "Mode3": "", "Chance3": "", "ChancePerLvl3": "", "Level3": "", "LvlPerLvl3": "", "Skill4": "", "Mode4": "", "Chance4": "", "ChancePerLvl4": "", "Level4": "", "LvlPerLvl4": "", "Skill5": "", "Mode5": "", "Chance5": "", "ChancePerLvl5": "", "Level5": "", "LvlPerLvl5": "", "Skill6": "", "Mode6": "", "Chance6": "", "ChancePerLvl6": "", "Level6": "", "LvlPerLvl6": "", "Head": "0", "Torso": "0", "Weapon": "0", "Shield": "0"}, {"Hireling": "Barbarian", "SubType": "1hs-Normal", "Version": "100", "Id": "24", "Class": "561", "Act": "5", "Difficulty": "1", "Level": "58", "Seller": "515", "NameFirst": "MercX101", "NameLast": "MercX167", "Gold": "9000", "Exp/Lvl": "120", "HP": "828", "HP/Lvl": "27", "Defense": "480", "Def/Lvl": "35", "Str": "158", "Str/Lvl": "15", "Dex": "101", "Dex/Lvl": "10", "AR": "750", "AR/Lvl": "35", "Share": "1", "Dmg-Min": "39", "Dmg-Max": "43", "Dmg/Lvl": "8", "Resist": "109", "Resist/Lvl": "7", "WType1": "swor", "WType2": "", "HireDesc": "", "DefaultChance": "50", "Skill1": "Bash", "Mode1": "5", "Chance1": "50", "ChancePerLvl1": "0", "Level1": "14", "LvlPerLvl1": "10", "Skill2": "Stun", "Mode2": "5", "Chance2": "50", "ChancePerLvl2": "0", "Level2": "11", "LvlPerLvl2": "8", "Skill3": "", "Mode3": "", "Chance3": "", "ChancePerLvl3": "", "Level3": "", "LvlPerLvl3": "", "Skill4": "", "Mode4": "", "Chance4": "", "ChancePerLvl4": "", "Level4": "", "LvlPerLvl4": "", "Skill5": "", "Mode5": "", "Chance5": "", "ChancePerLvl5": "", "Level5": "", "LvlPerLvl5": "", "Skill6": "", "Mode6": "", "Chance6": "", "ChancePerLvl6": "", "Level6": "", "LvlPerLvl6": "", "Head": "0", "Torso": "0", "Weapon": "0", "Shield": "0"}, {"Hireling": "Barbarian", "SubType": "1hs-Normal", "Version": "100", "Id": "24", "Class": "561", "Act": "5", "Difficulty": "1", "Level": "80", "Seller": "515", "NameFirst": "MercX101", "NameLast": "MercX167", "Gold": "9000", "Exp/Lvl": "120", "HP": "1422", "HP/Lvl": "45", "Defense": "1250", "Def/Lvl": "50", "Str": "200", "Str/Lvl": "15", "Dex": "129", "Dex/Lvl": "10", "AR": "1520", "AR/Lvl": "45", "Share": "1", "Dmg-Min": "61", "Dmg-Max": "65", "Dmg/Lvl": "8", "Resist": "148", "Resist/Lvl": "4", "WType1": "swor", "WType2": "", "HireDesc": "", "DefaultChance": "50", "Skill1": "Bash", "Mode1": "5", "Chance1": "75", "ChancePerLvl1": "0", "Level1": "21", "LvlPerLvl1": "0", "Skill2": "Stun", "Mode2": "5", "Chance2": "75", "ChancePerLvl2": "0", "Level2": "17", "LvlPerLvl2": "0", "Skill3": "", "Mode3": "", "Chance3": "", "ChancePerLvl3": "", "Level3": "", "LvlPerLvl3": "", "Skill4": "", "Mode4": "", "Chance4": "", "ChancePerLvl4": "", "Level4": "", "LvlPerLvl4": "", "Skill5": "", "Mode5": "", "Chance5": "", "ChancePerLvl5": "", "Level5": "", "LvlPerLvl5": "", "Skill6": "", "Mode6": "", "Chance6": "", "ChancePerLvl6": "", "Level6": "", "LvlPerLvl6": "", "Head": "0", "Torso": "0", "Weapon": "0", "Shield": "0"}, {"Hireling": "Barbarian", "SubType": "1hs-Normal", "Version": "100", "Id": "25", "Class": "561", "Act": "5", "Difficulty": "1", "Level": "28", "Seller": "515", "NameFirst": "MercX101", "NameLast": "MercX167", "Gold": "9000", "Exp/Lvl": "120", "HP": "288", "HP/Lvl": "18", "Defense": "180", "Def/Lvl": "10", "Str": "101", "Str/Lvl": "15", "Dex": "63", "Dex/Lvl": "10", "AR": "150", "AR/Lvl": "20", "Share": "1", "Dmg-Min": "16", "Dmg-Max": "20", "Dmg/Lvl": "6", "Resist": "56", "Resist/Lvl": "7", "WType1": "swor", "WType2": "", "HireDesc": "", "DefaultChance": "50", "Skill1": "Bash", "Mode1": "5", "Chance1": "15", "ChancePerLvl1": "0", "Level1": "4", "LvlPerLvl1": "10", "Skill2": "Stun", "Mode2": "5", "Chance2": "15", "ChancePerLvl2": "0", "Level2": "3", "LvlPerLvl2": "8", "Skill3": "", "Mode3": "", "Chance3": "", "ChancePerLvl3": "", "Level3": "", "LvlPerLvl3": "", "Skill4": "", "Mode4": "", "Chance4": "", "ChancePerLvl4": "", "Level4": "", "LvlPerLvl4": "", "Skill5": "", "Mode5": "", "Chance5": "", "ChancePerLvl5": "", "Level5": "", "LvlPerLvl5": "", "Skill6": "", "Mode6": "", "Chance6": "", "ChancePerLvl6": "", "Level6": "", "LvlPerLvl6": "", "Head": "0", "Torso": "0", "Weapon": "0", "Shield": "0"}, {"Hireling": "Barbarian", "SubType": "1hs-Normal", "Version": "100", "Id": "25", "Class": "561", "Act": "5", "Difficulty": "1", "Level": "58", "Seller": "515", "NameFirst": "MercX101", "NameLast": "MercX167", "Gold": "9000", "Exp/Lvl": "120", "HP": "828", "HP/Lvl": "27", "Defense": "480", "Def/Lvl": "35", "Str": "158", "Str/Lvl": "15", "Dex": "101", "Dex/Lvl": "10", "AR": "750", "AR/Lvl": "35", "Share": "1", "Dmg-Min": "39", "Dmg-Max": "43", "Dmg/Lvl": "8", "Resist": "109", "Resist/Lvl": "7", "WType1": "swor", "WType2": "", "HireDesc": "", "DefaultChance": "50", "Skill1": "Bash", "Mode1": "5", "Chance1": "50", "ChancePerLvl1": "0", "Level1": "14", "LvlPerLvl1": "10", "Skill2": "Stun", "Mode2": "5", "Chance2": "50", "ChancePerLvl2": "0", "Level2": "11", "LvlPerLvl2": "8", "Skill3": "", "Mode3": "", "Chance3": "", "ChancePerLvl3": "", "Level3": "", "LvlPerLvl3": "", "Skill4": "", "Mode4": "", "Chance4": "", "ChancePerLvl4": "", "Level4": "", "LvlPerLvl4": "", "Skill5": "", "Mode5": "", "Chance5": "", "ChancePerLvl5": "", "Level5": "", "LvlPerLvl5": "", "Skill6": "", "Mode6": "", "Chance6": "", "ChancePerLvl6": "", "Level6": "", "LvlPerLvl6": "", "Head": "0", "Torso": "0", "Weapon": "0", "Shield": "0"}, {"Hireling": "Barbarian", "SubType": "1hs-Normal", "Version": "100", "Id": "25", "Class": "561", "Act": "5", "Difficulty": "1", "Level": "80", "Seller": "515", "NameFirst": "MercX101", "NameLast": "MercX167", "Gold": "9000", "Exp/Lvl": "120", "HP": "1422", "HP/Lvl": "45", "Defense": "1250", "Def/Lvl": "50", "Str": "200", "Str/Lvl": "15", "Dex": "129", "Dex/Lvl": "10", "AR": "1520", "AR/Lvl": "45", "Share": "1", "Dmg-Min": "61", "Dmg-Max": "65", "Dmg/Lvl": "8", "Resist": "148", "Resist/Lvl": "4", "WType1": "swor", "WType2": "", "HireDesc": "", "DefaultChance": "50", "Skill1": "Bash", "Mode1": "5", "Chance1": "75", "ChancePerLvl1": "0", "Level1": "21", "LvlPerLvl1": "0", "Skill2": "Stun", "Mode2": "5", "Chance2": "75", "ChancePerLvl2": "0", "Level2": "17", "LvlPerLvl2": "0", "Skill3": "", "Mode3": "", "Chance3": "", "ChancePerLvl3": "", "Level3": "", "LvlPerLvl3": "", "Skill4": "", "Mode4": "", "Chance4": "", "ChancePerLvl4": "", "Level4": "", "LvlPerLvl4": "", "Skill5": "", "Mode5": "", "Chance5": "", "ChancePerLvl5": "", "Level5": "", "LvlPerLvl5": "", "Skill6": "", "Mode6": "", "Chance6": "", "ChancePerLvl6": "", "Level6": "", "LvlPerLvl6": "", "Head": "0", "Torso": "0", "Weapon": "0", "Shield": "0"}];
const ACT5_MERC_NAMES=["Vardhaka", "Khan", "Klisk", "Bors", "Brom", "Wiglaf", "Hrothgar", "Scyld", "Healfdane", "Heorogar", "Halgaunt", "Hygelac", "Egtheow", "Bohdan", "Wulfgar", "Hild", "Heatholaf", "Weder", "Vikhyat", "Unferth", "Sigemund", "Heremod", "Hengest", "Folcwald", "Frisian", "Hnaef", "Guthlaf", "Oslaf", "Yrmenlaf", "Garmund", "Freawaru", "Eadgils", "Onela", "Damien", "Erfor", "Weohstan", "Wulf", "Bulwye", "Lief", "Magnus", "Klatu", "Drus", "Hoku", "Kord", "Uther", "Ip", "Ulf", "Tharr", "Kaelim", "Ulric", "Alaric", "Ethelred", "Caden", "Elgifu", "Tostig", "Alcuin", "Emund", "Sigurd", "Gorm", "Hollis", "Ragnar", "Torkel", "Wulfstan", "Alban", "Barloc", "Bill", "Theodoric"];
