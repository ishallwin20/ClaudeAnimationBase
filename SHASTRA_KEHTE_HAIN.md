# SHASTRA KEHTE HAIN: Hindi trial reels on family customs

## Context

Owner, 3 Dec 2026: @true_factgrow grew to 186k followers in about a month with 38 reels. We make content like theirs
and post it **only as trial reels** (shown to non-followers), to reach a new audience.

What their numbers say (read on 3 Dec):
- **What wins:** a Hinglish "kyun?" question about a custom every family knows, answered from scripture, usually on
  the side of women or the family. Their four biggest: 33 crore gods → "1" (6.5M views, 240k shares), can a daughter do
  pind daan (2.6M), Sita's surname (2.3M), why the cow is "Maa" (1.7M). Then love marriage "un-Indian?" (953k) and
  the "too educated" bahu (425k).
- **What flops:** pure myth, science debunks and ritual how-tos (Rahu, Arabic numerals, Ganga jal, Diwali puja,
  7 phere): 25–43k.
- **Shares drive it.** Every caption says who to send it to; the 6.5M reel has almost half as many shares as likes.
- **The look matters less than the hook:** a big question on the cover and trending devotional audio.

We don't repeat their topics. We pick new customs in the same pattern, and we beat them on accuracy: their claims are
loose, ours carry the verse on screen.

## Series rules

- **Style: 3D** (owner's pick), with the film look kept matte ([3D_GUIDE.md](3D_GUIDE.md)). Objects and places over
  characters: little matte-brass figurines and household things, not 2D cut-outs.
- **Language:** Hindi voiceover, Sarvam **simran** (bulbul:v3, `hi-IN`; the tts text in Devanagari). Captions in
  Roman Hinglish, as people type it, karaoke `say()` chunks with the key word in gold. The verse appears once on screen
  in Devanagari with its reference.
- **Length:** 35–50 s. Pay off the hook in ~5 s; one idea per reel.
- **Shape:** frame-0 hook (the cover question, one subject) → the custom we all know → "shastra kya kehte hain" → the
  verse on screen → the twist line people will quote → the share line ("Ye reel ___ ko bhejo") → the card.
- **Card:** the no-price Navadurga card (`navCard`) with follow (owner, 3 Dec).
- **Audio:** VO + SFX + a soft score bed that rises under the card ([reel-card-music] rule: pad the voice, no cut).
- **Sources:** each reel's storyboard lists "Facts used" with verse numbers, checked in a verse-numbered edition before
  the build. Never claim a negative ("X is not in any shastra") unless a source says it. Hedge nothing on screen that
  the source states plainly; add nothing it doesn't.
- **Instagram caption:** the question in the first 125 characters (Hinglish), 2–3 lines of answer with the references,
  the share line, the books line + link in bio, 12–15 Hindi/English hashtags. Pinned comment: a question that splits
  the comments.
- **Branches:** `ad/<n>-books123-<idea>`, delivered to `out/<name>_out/` like every reel.

## The 7 topics

| # | Hook (cover / frame 0) | The answer and twist | Sources | Status of the check | Share line |
|---|---|---|---|---|---|
| 1 | **MAA YA PAPA? Shastra ke hisaab se kaun bada?** | The line we all know is four lines: *Matri devo bhava, Pitri devo bhava, Acharya devo bhava, Atithi devo bhava*: Maa comes first, the guest comes last. Manu then puts a number on it: 1 acharya = 10 upadhyayas, a father = 100 acharyas, and a mother outweighs **1,000 fathers**. A brass balance: Maa alone on one pan, Papas pouring onto the other until there are a thousand, and it doesn't move | Taittiriya Up., Shiksha Valli 11; Manusmriti 2.145 | ✔ both verses read 3 Dec (wisdomlib, Jha; Sastri) | "Apni Maa ko bhejo. Papa ko bhi… himmat hai toh" |
| 2 | **PAPA KA NAAM HI KYUN?** Arjun ko Krishna ne kis naam se bulaya? | In the Gita Krishna calls Arjun *Partha* (son of Pritha, Kunti's own name) and *Kaunteya* (son of Kunti), again and again. Karna is *Radheya*, Bhishma *Gangeya*, Lakshman *Saumitri*, Hanuman *Anjaneya*, and the Chandogya names Krishna *Devakiputra*. The heroes carried their mothers' names | Bhagavad Gita (e.g. 1.25 Partha, 2.14 Kaunteya); Chandogya 3.17.6; Valmiki (Saumitri) | to check: verse numbers and the count of Partha/Kaunteya in a concordance | "Us dost ko bhejo jiske naam mein Maa ka naam hai" |
| 3 | **LADKIYAN VED NAHI PADH SAKTIN?** | Women didn't only read the Vedas, they **composed** them: Ghosha (Rigveda 10.39–40), Apala (8.91), Lopamudra (1.179), Vak Ambhrini, whose Devi Sukta is 10.125. Gargi questioned Yajnavalkya in Janaka's court till he warned her to stop | Rigveda (Anukramani rishis); Brihadaranyaka Up. 3.6, 3.8 | to check: each hymn's rishi in the Anukramani; BU verse numbers | "Har us beti ko bhejo jo padhai kar rahi hai" |
| 4 | **DAHEJ KA PAISA KISKA?** | Manu lists the six kinds of *stridhan* (what she gets before the fire, at the vidaai, as a gift of love, from her brother, mother and father): it is **hers**. Relatives who live off a woman's property "sink to hell". And taking dowry is a crime today (Dowry Prohibition Act, 1961). Never say the shastras endorse dowry | Manusmriti 9.194, 3.52; Dowry Prohibition Act 1961 ss. 3–4 | ✔ Manu read 3 Dec; the Act to cite from indiacode | "Shaadi waale ghar mein bhejo" |
| 5 | **SHAADI MEIN LADKI KI MARZI?** | No one came to ask for Savitri, so her father the king told her: go and **choose your husband yourself**. She travelled, picked Satyavan, a prince in exile in the forest, and stood by her choice when Narad warned he had a year to live. Damayanti chose Nala over four gods at her swayamvara | Mahabharata, Vana Parva 3.277–283 (Savitri), 3.54 (Damayanti) | to check: the verse of Ashvapati's words in the critical edition | "Us ladki ko bhejo jiske ghar waale rishta dhoondh rahe hain" |
| 6 | **PATNI KE BINA POOJA ADHOORI?** | A yajna needs the wife beside the husband: "he who has no wife is without sacrifice". So when Ram held the Ashvamedha without Sita, he did not take another wife: he had **a golden Sita** made and sat beside her | Valmiki, Uttara Kanda (the Ashvamedha; Shastri ch. 91); *ayajño vā eṣa yo 'patnīkaḥ* (Taittiriya Brahmana 2.2.2.6, as usually cited) | to check: the sarga/verse in a Gita Press edition; the Brahmana citation; "did not remarry" only if the text says it | "Apne jeevansathi ko bhejo" |
| 7 | **PAIR CHHOONE SE KYA MILTA HAI?** | Manu counts it: whoever greets elders and serves them grows in **four things**: long life, learning (*vidya*; Medhatithi's text reads *dharma*), fame and strength. And the right way: cross your hands, right hand to the right foot, left to the left | Manusmriti 2.121, 2.72 | ✔ 2.121 read 3 Dec (note the reading); 2.72 to check | "Ghar ke sabse chhote ko bhejo" |

Order: 1 first (no one argues with a mother; a share line that writes itself), then 4, 5, 2, 6, 3, 7. Read the first
three trial reels' views, shares and non-follower reach before changing the order.

## Episodes

- **Ep 1, Maa ya Papa:** ad 127, `ad/127-books123-maa-papa`, built 3 Dec 2026 (52.7 s, out/maa_out). A brass tarazu
  with figurines; a thousand instanced Papas pour onto one pan and Maa's side stays down. Ask its trial-reel reach,
  shares and follows before Ep 2.
