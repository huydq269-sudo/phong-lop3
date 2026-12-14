const IOE_SECTIONS = [
  {
    id: 1,
    title: "Dạng 1. Choose The Correct Answer",
    shortTitle: "1. Trắc nghiệm (MCQ)",
    instruction: "Chọn đáp án đúng nhất.",
    type: "mcq",
    questions: [
      { id: 1, prompt: "My cousin ___ breakfast at half past six every morning.", options: ["have", "has", "is having", "having"], answer: 1 },
      { id: 2, prompt: "There are five ___ on the shelf.", options: ["dictionary", "dictionarys", "dictionaries", "dictionaryes"], answer: 2 },
      { id: 3, prompt: "“Whose gloves are these?” – “They are ___.”", options: ["my", "mine", "me", "I"], answer: 1 },
      { id: 4, prompt: "Lucy can skate, but she ___ ride a horse.", options: ["doesn't", "isn’t", "can’t", "hasn’t"], answer: 2 },
      { id: 5, prompt: "The library is ___ the music room and the computer room.", options: ["under", "between", "behind", "above"], answer: 1 },
      { id: 6, prompt: "Choose the correct question for: “It is cloudy and cool.”", options: ["Where is the weather?", "What is the weather like?", "How weather is it?", "What weather does it like?"], answer: 1 },
      { id: 7, prompt: "Sam and Ben ___ a model plane now.", options: ["make", "makes", "are making", "is making"], answer: 2 },
      { id: 8, prompt: "We need ___ orange and two bananas for the fruit salad.", options: ["a", "an", "some", "any"], answer: 1 },
      { id: 9, prompt: "The opposite of “noisy” is ___.", options: ["quiet", "busy", "bright", "strong"], answer: 0 },
      { id: 10, prompt: "Which word has the same meaning as “begin”?", options: ["finish", "start", "stop", "close"], answer: 1 },
      { id: 11, prompt: "How ___ milk is there in the bottle?", options: ["many", "much", "old", "often"], answer: 1 },
      { id: 12, prompt: "My birthday is ___ the twenty-third of August.", options: ["in", "at", "on", "from"], answer: 2 },
      { id: 13, prompt: "The children ___ their teeth before bedtime.", options: ["brush", "brushes", "brushing", "are brush"], answer: 0 },
      { id: 14, prompt: "“Would you like some juice?” – “___”", options: ["Yes, please.", "Yes, I like.", "No, I would.", "Here you are."], answer: 0 },
      { id: 15, prompt: "A person who helps sick animals is a ___.", options: ["vet", "pilot", "baker", "dentist"], answer: 0 },
      { id: 16, prompt: "Which sentence is correct?", options: ["He don’t like carrots.", "He doesn’t likes carrots.", "He doesn’t like carrots.", "He not like carrots."], answer: 2 },
      { id: 17, prompt: "Mia is the ___ child in her family. She has two older brothers.", options: ["young", "younger", "youngest", "most young"], answer: 2 },
      { id: 18, prompt: "The train leaves at 8:15. It leaves at ___.", options: ["a quarter past eight", "a quarter to eight", "half past eight", "fifteen to nine"], answer: 0 },
      { id: 19, prompt: "Please speak ___; the baby is sleeping.", options: ["quietly", "quick", "loud", "noisy"], answer: 0 },
      { id: 20, prompt: "If today is Thursday, tomorrow is ___.", options: ["Tuesday", "Wednesday", "Friday", "Saturday"], answer: 2 }
    ]
  },
  {
    id: 2,
    title: "Dạng 2. Fill In The Blank",
    shortTitle: "2. Điền từ vào chỗ trống",
    instruction: "Điền MỘT từ thích hợp vào mỗi chỗ trống.",
    type: "fill",
    questions: [
      { id: 1, before: "My grandparents live", after: "a small village near Hue.", answers: ["in"] },
      { id: 2, before: "Look! The puppy is hiding", after: "the sofa.", answers: ["behind", "under"] },
      { id: 3, before: "There", after: "some cheese in the fridge.", answers: ["is"] },
      { id: 4, before: "How often", after: "your sister practise the piano?", answers: ["does"] },
      { id: 5, before: "We usually go swimming", after: "Sunday mornings.", answers: ["on"] },
      { id: 6, before: "These blue notebooks are", after: ". I bought them yesterday.", answers: ["mine"] },
      { id: 7, before: "The boys are tired,", after: "they are still playing basketball.", answers: ["but"] },
      { id: 8, before: "Please give me", after: "water. I am thirsty.", answers: ["some"] },
      { id: 9, before: "What time", after: "the film start?", answers: ["does"] },
      { id: 10, before: "Anna is good", after: "drawing animals.", answers: ["at"] },
      { id: 11, before: "The museum is next", after: "the post office.", answers: ["to"] },
      { id: 12, before: "My father goes to work", after: "bus.", answers: ["by"] },
      { id: 13, before: "There are twelve months", after: "a year.", answers: ["in"] },
      { id: 14, before: "Can you help me", after: "this box?", answers: ["carry", "with"] },
      { id: 15, before: "The students are listening", after: "their teacher carefully.", answers: ["to"] },
      { id: 16, before: "A dolphin can swim, but it", after: "fly.", answers: ["cannot", "can't"] },
      { id: 17, before: "We wear a raincoat", after: "it is rainy.", answers: ["when"] },
      { id: 18, before: "The red dress is more expensive", after: "the green one.", answers: ["than"] },
      { id: 19, before: "Tom has a fever, so he should", after: "in bed.", answers: ["stay"] },
      { id: 20, before: "How", after: "does the elephant weigh?", answers: ["much"] }
    ]
  },
  {
    id: 3,
    title: "Dạng 3. Missing Letters",
    shortTitle: "3. Điền chữ cái thiếu",
    instruction: "Quan sát hình bên trái và điền chữ cái còn thiếu (hoặc cả từ đúng) vào ô trống.",
    type: "image-text",
    image: "../assets/image1.webp",
    questions: [
      { id: 1, prompt: "Febr_ary", answers: ["u", "february"] },
      { id: 2, prompt: "l_brary", answers: ["i", "library"] },
      { id: 3, prompt: "vege_able", answers: ["t", "vegetable"] },
      { id: 4, prompt: "bec_use", answers: ["a", "because"] },
      { id: 5, prompt: "fav_urite", answers: ["o", "favourite"] },
      { id: 6, prompt: "kn_fe", answers: ["i", "knife"] },
      { id: 7, prompt: "w_ndow", answers: ["i", "window"] },
      { id: 8, prompt: "bea_tiful", answers: ["u", "beautiful"] },
      { id: 9, prompt: "diff_cult", answers: ["i", "difficult"] },
      { id: 10, prompt: "morn_ng", answers: ["i", "morning"] },
      { id: 11, prompt: "ch_cken", answers: ["i", "chicken"] },
      { id: 12, prompt: "th_rsty", answers: ["i", "thirsty"] },
      { id: 13, prompt: "h_spital", answers: ["o", "hospital"] },
      { id: 14, prompt: "c_untryside", answers: ["o", "countryside"] },
      { id: 15, prompt: "p_cture", answers: ["i", "picture"] },
      { id: 16, prompt: "s_ndwich", answers: ["a", "sandwich"] },
      { id: 17, prompt: "we_ther", answers: ["a", "weather"] },
      { id: 18, prompt: "qu_stion", answers: ["e", "question"] },
      { id: 19, prompt: "comp_ter", answers: ["u", "computer"] },
      { id: 20, prompt: "fr_endly", answers: ["i", "friendly"] }
    ]
  },
  {
    id: 4,
    title: "Dạng 4. Unscramble Letters",
    shortTitle: "4. Sắp xếp chữ cái",
    instruction: "Quan sát hình bên trái và sắp xếp các chữ cái thành từ tiếng Anh đúng.",
    type: "image-text",
    image: "../assets/image2.webp",
    questions: [
      { id: 1, prompt: "r-e-h-t-e-a-w", answers: ["weather"] },
      { id: 2, prompt: "a-r-b-r-i-l-y", answers: ["library"] },
      { id: 3, prompt: "t-a-k-e-r-m", answers: ["market"] },
      { id: 4, prompt: "r-u-h-s-d-a-y-t", answers: ["thursday"] },
      { id: 5, prompt: "t-i-q-u-e", answers: ["quiet"] },
      { id: 6, prompt: "n-k-i-t-h", answers: ["think"] },
      { id: 7, prompt: "s-o-r-c-a-s", answers: ["across"] },
      { id: 8, prompt: "y-r-o-t-s", answers: ["story"] },
      { id: 9, prompt: "n-g-e-r-a-o", answers: ["orange"] },
      { id: 10, prompt: "d-e-n-r-i-f", answers: ["friend"] },
      { id: 11, prompt: "o-r-m-r-t-o-o-w", answers: ["tomorrow"] },
      { id: 12, prompt: "e-n-i-c-i-d-e-m", answers: ["medicine"] },
      { id: 13, prompt: "i-f-f-d-e-r-e-n-t", answers: ["different"] },
      { id: 14, prompt: "n-u-o-c-t-r-y", answers: ["country"] },
      { id: 15, prompt: "e-r-a-s-w-n", answers: ["answer"] },
      { id: 16, prompt: "t-r-o-c-d-o", answers: ["doctor"] },
      { id: 17, prompt: "n-t-i-e-r-w", answers: ["winter"] },
      { id: 18, prompt: "l-y-m-a-f-i", answers: ["family"] },
      { id: 19, prompt: "s-e-m-o-t-i-m-e-s", answers: ["sometimes"] },
      { id: 20, prompt: "i-x-c-e-t-e-d", answers: ["excited"] }
    ]
  },
  {
    id: 5,
    title: "Dạng 5. Odd One Out",
    shortTitle: "5. Chọn từ khác loại",
    instruction: "Chọn từ khác loại với các từ còn lại.",
    type: "odd",
    questions: [
      { id: 1, options: ["cucumber", "cabbage", "carrot", "lemon"], answer: 3 },
      { id: 2, options: ["uncle", "aunt", "cousin", "neighbour"], answer: 3 },
      { id: 3, options: ["Monday", "April", "Friday", "Sunday"], answer: 1 },
      { id: 4, options: ["hospital", "chemist’s", "headache", "clinic"], answer: 2 },
      { id: 5, options: ["slowly", "carefully", "friendly", "quietly"], answer: 2 },
      { id: 6, options: ["river", "mountain", "forest", "traffic"], answer: 3 },
      { id: 7, options: ["spoon", "plate", "bowl", "pillow"], answer: 3 },
      { id: 8, options: ["pilot", "airport", "farmer", "plane"], answer: 2 },
      { id: 9, options: ["rabbit", "rainy", "windy", "cloudy"], answer: 0 },
      { id: 10, options: ["reading", "interesting", "drawing", "cycling"], answer: 1 },
      { id: 11, options: ["eleven", "twelfth", "thirteen", "nineteen"], answer: 1 },
      { id: 12, options: ["behind", "between", "under", "across"], answer: 3 },
      { id: 13, options: ["mine", "ours", "their", "yours"], answer: 2 },
      { id: 14, options: ["wake up", "have lunch", "go home", "yesterday"], answer: 3 },
      { id: 15, options: ["parrot", "penguin", "rabbit", "kitten"], answer: 1 },
      { id: 16, options: ["careful", "helpful", "beautiful", "quickly"], answer: 3 },
      { id: 17, options: ["shirt", "dress", "scarf", "shorts"], answer: 2 },
      { id: 18, options: ["museum", "stadium", "teacher", "bakery"], answer: 2 },
      { id: 19, options: ["always", "usually", "often", "early"], answer: 3 },
      { id: 20, options: ["circle", "triangle", "rectangle", "purple"], answer: 3 }
    ]
  },
  {
    id: 6,
    title: "Dạng 6. Matching",
    shortTitle: "6. Nối từ với định nghĩa",
    instruction: "Nối mỗi từ ở Cột A với định nghĩa phù hợp ở Cột B.",
    type: "matching",
    definitions: {
      A: "a trip from one place to another",
      B: "a person who checks and fixes teeth",
      C: "a tool that shows direction",
      D: "a place surrounded by water",
      E: "needing food",
      F: "a person who prepares medicine",
      G: "a young male relative: a brother’s or sister’s son",
      H: "a place where trains stop",
      I: "use something and return it later",
      J: "speak very softly",
      K: "a four-sided shape with four right angles",
      L: "a card asking someone to come to an event",
      M: "a large stream of water falling from a high place",
      N: "a small spoon used for tea or sugar",
      O: "a hard hat that protects your head",
      P: "a list showing days, weeks, and months",
      Q: "a large Australian animal that jumps",
      R: "an outdoor platform attached to an upper floor",
      S: "process used materials so they can be used again",
      T: "how hot or cold something is"
    },
    questions: [
      { id: 1, word: "pharmacist", answer: "F" },
      { id: 2, word: "compass", answer: "C" },
      { id: 3, word: "nephew", answer: "G" },
      { id: 4, word: "waterfall", answer: "M" },
      { id: 5, word: "teaspoon", answer: "N" },
      { id: 6, word: "helmet", answer: "O" },
      { id: 7, word: "dentist", answer: "B" },
      { id: 8, word: "calendar", answer: "P" },
      { id: 9, word: "kangaroo", answer: "Q" },
      { id: 10, word: "balcony", answer: "R" },
      { id: 11, word: "whisper", answer: "J" },
      { id: 12, word: "journey", answer: "A" },
      { id: 13, word: "recycle", answer: "S" },
      { id: 14, word: "temperature", answer: "T" },
      { id: 15, word: "island", answer: "D" },
      { id: 16, word: "hungry", answer: "E" },
      { id: 17, word: "rectangle", answer: "K" },
      { id: 18, word: "station", answer: "H" },
      { id: 19, word: "borrow", answer: "I" },
      { id: 20, word: "invitation", answer: "L" }
    ]
  },
  {
    id: 7,
    title: "Dạng 7. Reorder Words",
    shortTitle: "7. Sắp xếp từ thành câu",
    instruction: "Nhấn chọn các từ theo đúng thứ tự để tạo thành câu hoàn chỉnh.",
    type: "reorder-words",
    questions: [
      { id: 1, words: ["usually", "school", "walks", "to", "Henry"], answer: "Henry usually walks to school." },
      { id: 2, words: ["are", "what", "looking", "you", "for"], answer: "What are you looking for?" },
      { id: 3, words: ["the", "than", "elephant", "heavier", "horse", "is", "the"], answer: "The elephant is heavier than the horse.", alts: ["Is the elephant heavier than the horse?"] },
      { id: 4, words: ["did", "yesterday", "where", "go", "your family"], answer: "Where did your family go yesterday?" },
      { id: 5, words: ["a", "there", "near", "is", "bakery", "here"], answer: "Is there a bakery near here?", alts: ["There is a bakery near here."] },
      { id: 6, words: ["should", "you", "more", "drink", "water"], answer: "You should drink more water.", alts: ["Should you drink more water?"] },
      { id: 7, words: ["many", "how", "books", "borrow", "she", "did"], answer: "How many books did she borrow?" },
      { id: 8, words: ["at", "bus", "the", "arrives", "ten", "nine", "past"], answer: "The bus arrives at ten past nine." },
      { id: 9, words: ["weather", "tomorrow", "what", "be", "will", "the", "like"], answer: "What will the weather be like tomorrow?" },
      { id: 10, words: ["never", "late", "our teacher", "is", "for class"], answer: "Our teacher is never late for class." },
      { id: 11, words: ["are", "table", "some", "on", "grapes", "the", "there"], answer: "There are some grapes on the table." },
      { id: 12, words: ["your", "subject", "which", "favourite", "is"], answer: "Which is your favourite subject?", alts: ["Which subject is your favourite?"] },
      { id: 13, words: ["can", "very", "dolphins", "swim", "fast"], answer: "Dolphins can swim very fast.", alts: ["Can dolphins swim very fast?"] },
      { id: 14, words: ["often", "grandparents", "do", "visit", "how", "you", "your"], answer: "How often do you visit your grandparents?" },
      { id: 15, words: ["because", "stayed", "it", "home", "raining", "was", "we", "at"], answer: "We stayed at home because it was raining.", alts: ["Because it was raining, we stayed at home."] },
      { id: 16, words: ["the", "opposite", "bank", "is", "library", "the"], answer: "The bank is opposite the library.", alts: ["The library is opposite the bank.", "Is the bank opposite the library?", "Is the library opposite the bank?"] },
      { id: 17, words: ["wearing", "girl", "a", "is", "striped", "shirt", "the"], answer: "The girl is wearing a striped shirt.", alts: ["Is the girl wearing a striped shirt?"] },
      { id: 18, words: ["would", "for", "what", "like", "breakfast", "you"], answer: "What would you like for breakfast?" },
      { id: 19, words: ["must", "before", "road", "look", "crossing", "you", "the"], answer: "You must look before crossing the road.", alts: ["Before crossing the road, you must look."] },
      { id: 20, words: ["made", "birthday", "my", "cake", "mother", "a", "chocolate"], answer: "My mother made a chocolate birthday cake." }
    ]
  },
  {
    id: 8,
    title: "Dạng 8. Choose The Correct Sentence",
    shortTitle: "8. Chọn câu đúng",
    instruction: "Chọn câu đúng ngữ pháp và chính tả.",
    type: "mcq",
    questions: [
      { id: 1, prompt: "Choose the sentence with correct punctuation.", options: ["Where do you live.", "Where do you live?", "where do you live?", "Where, do you live?"], answer: 1 },
      { id: 2, prompt: "Choose the correct sentence.", options: ["These child are playing.", "These children is playing.", "These children are playing.", "This children are playing."], answer: 2 },
      { id: 3, prompt: "Choose the correct sentence.", options: ["She always brushes her teeth.", "She brushes always her teeth.", "Always she brushes her teeth.", "She her teeth always brushes."], answer: 0 },
      { id: 4, prompt: "Choose the correct sentence.", options: ["There isn’t any sugar.", "There aren’t any sugar.", "There isn’t some sugar.", "There not any sugar."], answer: 0 },
      { id: 5, prompt: "Choose the correct sentence.", options: ["How much apples do you need?", "How many apple do you need?", "How many apples do you need?", "How apples many do you need?"], answer: 2 },
      { id: 6, prompt: "Choose the correct sentence.", options: ["My brother is taller than me.", "My brother is more tall than me.", "My brother taller than I.", "My brother is tallest than me."], answer: 0 },
      { id: 7, prompt: "Choose the correct sentence.", options: ["Can your sister plays chess?", "Does your sister can play chess?", "Can your sister play chess?", "Can play your sister chess?"], answer: 2 },
      { id: 8, prompt: "Choose the correct sentence.", options: ["The children are having a picnic now.", "The children have a picnic now.", "The children is having a picnic now.", "The children having a picnic now."], answer: 0 },
      { id: 9, prompt: "Choose the correct sentence.", options: ["He was at the zoo last Sunday.", "He is at the zoo last Sunday.", "He were at the zoo last Sunday.", "He did at the zoo last Sunday."], answer: 0 },
      { id: 10, prompt: "Choose the correct sentence.", options: ["I’d like an bowl of soup.", "I’d like a bowl of soup.", "I like a bowl soup.", "I’d liking a bowl of soup."], answer: 1 },
      { id: 11, prompt: "Choose the correct sentence.", options: ["The cinema is next the supermarket.", "The cinema next to the supermarket.", "The cinema is next to the supermarket.", "The cinema is to next the supermarket."], answer: 2 },
      { id: 12, prompt: "Choose the correct sentence.", options: ["What does she look like?", "What she does look like?", "How does she look like?", "What is she look like?"], answer: 0 },
      { id: 13, prompt: "Choose the correct sentence.", options: ["We mustn’t run in the corridor.", "We don’t must run in the corridor.", "We mustn’t to run in the corridor.", "We not must run in corridor."], answer: 0 },
      { id: 14, prompt: "Choose the correct sentence.", options: ["My favourite animals are pandas.", "My favourite animal are pandas.", "My favourite animals is pandas.", "My favourite are animal pandas."], answer: 0 },
      { id: 15, prompt: "Choose the correct sentence.", options: ["It takes me fifteen minutes to walk there.", "It takes I fifteen minutes walk there.", "It take me fifteen minutes to walking there.", "It is fifteen minutes me to walk there."], answer: 0 },
      { id: 16, prompt: "Choose the correct sentence.", options: ["What did you bought?", "What do you buy yesterday?", "What did you buy?", "What you did buy?"], answer: 2 },
      { id: 17, prompt: "Choose the correct sentence.", options: ["They are going visit Da Nang.", "They are going to visit Da Nang.", "They going to visit Da Nang.", "They are go to visit Da Nang."], answer: 1 },
      { id: 18, prompt: "Choose the correct sentence.", options: ["May I borrow your ruler?", "May I borrowing your ruler?", "May borrow I your ruler?", "Do I may borrow your ruler?"], answer: 0 },
      { id: 19, prompt: "Choose the correct sentence.", options: ["There were a lot of people at the festival.", "There was a lot of people at the festival.", "There were much people at the festival.", "There are a lot of people at the festival yesterday."], answer: 0 },
      { id: 20, prompt: "Choose the correct sentence.", options: ["Neither answer are correct.", "Neither answer is correct.", "Neither answers is correct.", "Neither answer be correct."], answer: 1 }
    ]
  },
  {
    id: 9,
    title: "Dạng 9. Find The Mistake",
    shortTitle: "9. Tìm & sửa lỗi sai",
    instruction: "Tìm từ/cụm từ sai và nhập cách sửa đúng (ví dụ: nhập 'has' hoặc 'have -> has').",
    type: "mistake",
    questions: [
      { id: 1, sentence: "My sister have a new purple backpack.", wrong: "have", fix: "has", answers: ["has", "have -> has"] },
      { id: 2, sentence: "There are a orange on the plate.", wrong: "a", fix: "an", answers: ["an", "a -> an"] },
      { id: 3, sentence: "He can sings very well.", wrong: "sings", fix: "sing", answers: ["sing", "sings -> sing"] },
      { id: 4, sentence: "Where does your grandparents live?", wrong: "does", fix: "do", answers: ["do", "does -> do"] },
      { id: 5, sentence: "The cat is between the table.", wrong: "between", fix: "under / on / behind", answers: ["under", "on", "behind", "between -> under", "between -> on", "between -> behind"] },
      { id: 6, sentence: "We are play badminton in the yard now.", wrong: "play", fix: "playing", answers: ["playing", "play -> playing"] },
      { id: 7, sentence: "She doesn’t likes spicy food.", wrong: "likes", fix: "like", answers: ["like", "likes -> like"] },
      { id: 8, sentence: "How much pencils are in the box?", wrong: "much", fix: "many", answers: ["many", "much -> many"] },
      { id: 9, sentence: "I was go to the aquarium yesterday.", wrong: "was go", fix: "went", answers: ["went", "was go -> went"] },
      { id: 10, sentence: "This shoes are too small for me.", wrong: "This", fix: "These", answers: ["these", "this -> these"] },
      { id: 11, sentence: "My birthday is in May 12th.", wrong: "in", fix: "on", answers: ["on", "in -> on"] },
      { id: 12, sentence: "Peter is more tall than his cousin.", wrong: "more tall", fix: "taller", answers: ["taller", "more tall -> taller"] },
      { id: 13, sentence: "There is some children near the gate.", wrong: "is", fix: "are", answers: ["are", "is -> are"] },
      { id: 14, sentence: "Please listen your teacher carefully.", wrong: "listen", fix: "listen to", answers: ["listen to", "to", "listen -> listen to"] },
      { id: 15, sentence: "What time does the shop opens?", wrong: "opens", fix: "open", answers: ["open", "opens -> open"] },
      { id: 16, sentence: "The students must to wear uniforms.", wrong: "to wear", fix: "wear", answers: ["wear", "to wear -> wear"] },
      { id: 17, sentence: "Her favourite subject are Science.", wrong: "are", fix: "is", answers: ["is", "are -> is"] },
      { id: 18, sentence: "I have got any stickers in my bag.", wrong: "any", fix: "some", answers: ["some", "any -> some"] },
      { id: 19, sentence: "They didn’t visited the museum.", wrong: "visited", fix: "visit", answers: ["visit", "visited -> visit"] },
      { id: 20, sentence: "Who book is this on the desk?", wrong: "Who", fix: "Whose", answers: ["whose", "who -> whose"] }
    ]
  },
  {
    id: 10,
    title: "Dạng 10. Complete The Dialogue",
    shortTitle: "10. Hoàn thành hội thoại",
    instruction: "Chọn câu đáp phù hợp nhất.",
    type: "mcq",
    questions: [
      { id: 1, prompt: "A: Could you show me the way to the stadium?  B: ___", options: ["It opens at nine.", "Go straight and turn left at the lights.", "I went there yesterday.", "Yes, I like stadiums."], answer: 1 },
      { id: 2, prompt: "A: What happened to your knee?  B: ___", options: ["I fell off my bike.", "It is on my leg.", "I am ten years old.", "It happens every day."], answer: 0 },
      { id: 3, prompt: "A: How long does the journey take?  B: ___", options: ["By coach.", "About two hours.", "At the station.", "Twice a week."], answer: 1 },
      { id: 4, prompt: "A: May I use your coloured pencils?  B: ___", options: ["Yes, here you are.", "No, I may.", "They are colourful.", "I use them yesterday."], answer: 0 },
      { id: 5, prompt: "A: Why are you carrying an umbrella?  B: ___", options: ["Because it may rain.", "It is under the chair.", "I carry it slowly.", "It is my mother."], answer: 0 },
      { id: 6, prompt: "A: What does your new teacher look like?  B: ___", options: ["She likes reading.", "She is tall with curly hair.", "She is in the classroom.", "She teaches English."], answer: 1 },
      { id: 7, prompt: "A: Would you like to join our chess club?  B: ___", options: ["Yes, I’d love to.", "Yes, I would chess.", "No, it isn’t.", "I join on Friday."], answer: 0 },
      { id: 8, prompt: "A: How often do you feed the rabbit?  B: ___", options: ["In the garden.", "Carrots and grass.", "Twice a day.", "It is very soft."], answer: 2 },
      { id: 9, prompt: "A: What was the concert like?  B: ___", options: ["It was exciting.", "It is at the theatre.", "At seven thirty.", "With my parents."], answer: 0 },
      { id: 10, prompt: "A: Shall we make a fruit salad?  B: ___", options: ["That’s a good idea.", "No, we shall.", "It is delicious yesterday.", "I make bananas."], answer: 0 },
      { id: 11, prompt: "A: Which bus goes to the science museum?  B: ___", options: ["The number 12.", "At the bus stop.", "It goes quickly.", "On Saturday."], answer: 0 },
      { id: 12, prompt: "A: I’m sorry I broke your ruler.  B: ___", options: ["Never mind.", "Here is the ruler.", "Yes, you broke.", "I’m sorry, too."], answer: 0 },
      { id: 13, prompt: "A: What should I do for a sore throat?  B: ___", options: ["You should drink warm water.", "You should run fast.", "You have a throat.", "You are healthy."], answer: 0 },
      { id: 14, prompt: "A: Whose jacket is hanging by the door?  B: ___", options: ["It is cold.", "It is mine.", "It is blue one.", "It hangs there."], answer: 1 },
      { id: 15, prompt: "A: Did you enjoy the school trip?  B: ___", options: ["Yes, it was great.", "Yes, I enjoy.", "No, I am not.", "It is tomorrow."], answer: 0 },
      { id: 16, prompt: "A: Can you tell me the time, please?  B: ___", options: ["It is half past four.", "It is a clock.", "At half past four yesterday.", "I tell the time."], answer: 0 },
      { id: 17, prompt: "A: How about going camping this weekend?  B: ___", options: ["Sounds fun!", "It sounds loudly.", "We camped Monday.", "The tent is green."], answer: 0 },
      { id: 18, prompt: "A: What are you going to wear to the party?  B: ___", options: ["My new blue dress.", "At my friend’s house.", "At six o’clock.", "I wore it last week."], answer: 0 },
      { id: 19, prompt: "A: Could I have the bill, please?  B: ___", options: ["Certainly.", "It costs a bill.", "You could have.", "The bill is food."], answer: 0 },
      { id: 20, prompt: "A: Is anything wrong with the computer?  B: ___", options: ["Yes, the screen is blank.", "Yes, it is a computer.", "No, it wrong.", "It is on the desk."], answer: 0 }
    ]
  },
  {
    id: 11,
    title: "Dạng 11. Reorder A Dialogue",
    shortTitle: "11. Sắp xếp hội thoại",
    instruction: "Sắp xếp 4 câu sau thành đoạn hội thoại hợp lý bằng nút ▲ / ▼.",
    type: "reorder-dialogue",
    questions: [
      { id: 1, lines: ["Sure. What would you like?", "Can you help me?", "A cheese sandwich, please.", "Anything to drink?"], answerOrder: [1, 0, 2, 3] },
      { id: 2, lines: ["Yes, they were!", "I watched the fireworks last night.", "They were beautiful!", "Me too."], answerOrder: [1, 3, 2, 0] },
      { id: 3, lines: ["I have a headache.", "You should rest.", "What’s the matter?", "Thank you."], answerOrder: [2, 0, 1, 3] },
      { id: 4, lines: ["At the sports centre.", "Where is the swimming lesson?", "What time does it start?", "At half past five."], answerOrder: [1, 0, 2, 3] },
      { id: 5, lines: ["Yes, I'm getting tired.", "Your bag looks heavy.", "Good idea.", "Why don't we take a taxi?"], answerOrder: [1, 0, 3, 2] },
      { id: 6, lines: ["It was sunny and warm.", "How was the weather?", "Did you go to the beach?", "Yes, we did."], answerOrder: [1, 0, 2, 3] },
      { id: 7, lines: ["Which one do you prefer?", "The green one.", "Here are two hats.", "It fits you well."], answerOrder: [2, 0, 1, 3] },
      { id: 8, lines: ["I lost my library card.", "Let’s ask the librarian.", "Why are you worried?", "Good idea."], answerOrder: [2, 0, 1, 3] },
      { id: 9, lines: ["No, thanks. I’m full.", "Would you like another pancake?", "Was it tasty?", "Yes, delicious!"], answerOrder: [1, 0, 2, 3] },
      { id: 10, lines: ["At my cousin’s house.", "Where did you stay?", "How long were you there?", "For three days."], answerOrder: [1, 0, 2, 3] },
      { id: 11, lines: ["I’m looking for the post office.", "Can I help you?", "It’s beside the bank.", "Thank you very much."], answerOrder: [1, 0, 2, 3] },
      { id: 12, lines: ["Because I want to buy a present.", "Why are you saving money?", "Whose birthday is it?", "My dad’s."], answerOrder: [1, 0, 2, 3] },
      { id: 13, lines: ["Yes, but not very fast.", "Can you type?", "Could you help me with this report?", "Of course."], answerOrder: [1, 0, 2, 3] },
      { id: 14, lines: ["We need flour, eggs and milk.", "What do we need for the cake?", "Do we need butter too?", "Yes, a little."], answerOrder: [1, 0, 2, 3] },
      { id: 15, lines: ["It leaves from Platform 4.", "Which platform is for Oxford?", "Is it leaving soon?", "In ten minutes."], answerOrder: [1, 0, 2, 3] },
      { id: 16, lines: ["I’m practising for the school show.", "Why are you singing?", "When is the show?", "Next Friday."], answerOrder: [1, 0, 2, 3] },
      { id: 17, lines: ["Yes, please close it.", "Is the window open?", "Are you cold?", "A little."], answerOrder: [1, 0, 2, 3] },
      { id: 18, lines: ["I found it under the sofa.", "Have you seen my toy car?", "Oh, thank you!", "Here you are."], answerOrder: [1, 0, 3, 2] },
      { id: 19, lines: ["Because the path is slippery.", "Why are you walking slowly?", "Did it rain?", "Yes, all morning."], answerOrder: [1, 0, 2, 3] },
      { id: 20, lines: ["I’d like to be a vet.", "What do you want to be?", "Why?", "Because I love animals."], answerOrder: [1, 0, 2, 3] }
    ]
  },
  {
    id: 12,
    title: "Dạng 12. Picture-Based Questions",
    shortTitle: "12. Câu hỏi theo tranh",
    instruction: "Quan sát từng bức tranh và chọn đáp án đúng.",
    type: "grouped-mcq",
    groups: [
      {
        title: "Scene 1 – Park",
        image: "../assets/image3.webp",
        questions: [
          { id: 1, prompt: "What is the boy doing?", options: ["He is flying a kite.", "He is riding a bike.", "He is climbing a tree.", "He is playing football."], answer: 0 },
          { id: 2, prompt: "What colour is the kite?", options: ["Blue", "Yellow", "Red", "Green"], answer: 2 },
          { id: 3, prompt: "Who is riding the bicycle?", options: ["The boy", "The girl", "Both children", "No one"], answer: 1 },
          { id: 4, prompt: "Where are the children?", options: ["At a beach", "In a classroom", "In a park", "At a farm"], answer: 2 },
          { id: 5, prompt: "Which statement is true?", options: ["The girl has a red bike.", "The boy is sitting down.", "The weather is sunny.", "There are three children."], answer: 2 }
        ]
      },
      {
        title: "Scene 2 – Classroom",
        image: "../assets/image4.webp",
        questions: [
          { id: 6, prompt: "How many desks can you see?", options: ["Two", "Three", "Four", "Five"], answer: 3 },
          { id: 7, prompt: "What word is on the board?", options: ["GOODBYE", "WELCOME", "SCIENCE", "MONDAY"], answer: 1 },
          { id: 8, prompt: "Which object is on the middle desk?", options: ["A yellow clock", "A yellow ball", "A yellow book", "A yellow ruler"], answer: 2 },
          { id: 9, prompt: "Where is the blue object?", options: ["On the right desk", "Under the board", "Near the window", "Behind the teacher"], answer: 2 },
          { id: 10, prompt: "Which sentence best describes the picture?", options: ["The classroom is empty.", "The students are in a playground.", "There are people near the right side.", "All the desks are red."], answer: 2 }
        ]
      },
      {
        title: "Scene 3 – Bedroom",
        image: "../assets/image5.webp",
        questions: [
          { id: 11, prompt: "Where is the cat?", options: ["On the bed", "Under the wardrobe", "Next to the window", "In the lamp"], answer: 0 },
          { id: 12, prompt: "What is beside the bed?", options: ["A fridge", "A lamp", "A bicycle", "A piano"], answer: 3 },
          { id: 13, prompt: "How many wardrobe doors are shown?", options: ["One", "Two", "Three", "Four"], answer: 1 },
          { id: 14, prompt: "What colour is the bed cover?", options: ["Blue", "Green", "Red", "Black"], answer: 0 },
          { id: 15, prompt: "Which statement is false?", options: ["There is a window.", "There is a cat.", "There is a piano.", "There is a picture."], answer: 0 }
        ]
      },
      {
        title: "Scene 4 – Birthday Party",
        image: "../assets/image6.webp",
        questions: [
          { id: 16, prompt: "How many candles are on the cake?", options: ["Two", "Three", "Four", "Five"], answer: 1 },
          { id: 17, prompt: "What is on the table?", options: ["A birthday cake", "A computer", "A fish tank", "A school bag"], answer: 0 },
          { id: 18, prompt: "How many children are shown?", options: ["Two", "Three", "Four", "Six"], answer: 2 },
          { id: 19, prompt: "Where are the presents?", options: ["Under the table only", "On both sides of the table", "On the cake", "Behind the wall"], answer: 1 },
          { id: 20, prompt: "What event is the picture about?", options: ["A school lesson", "A football match", "A birthday party", "A train journey"], answer: 2 }
        ]
      }
    ]
  },
  {
    id: 13,
    title: "Dạng 13. Reading Multiple Choice",
    shortTitle: "13. Đọc hiểu trắc nghiệm",
    instruction: "Đọc bốn đoạn văn và chọn đáp án đúng.",
    type: "grouped-mcq",
    groups: [
      {
        title: "The Rooftop Garden",
        passage: "Linh's school has a small garden on the roof. Her class grows tomatoes, beans and herbs there. Every Tuesday, two pupils water the plants before lessons. Linh likes the mint because it smells fresh. Last month, the class picked twelve tomatoes and used them to make sandwiches. The garden also attracts butterflies, so the pupils keep a notebook to record their colours and numbers.",
        questions: [
          { id: 1, prompt: "Where is the garden?", options: ["Behind the school", "On the roof", "Next to the library", "In Linh’s house"], answer: 1 },
          { id: 2, prompt: "When do pupils water the plants?", options: ["Every Monday", "Every Tuesday", "Every Friday", "At weekends"], answer: 1 },
          { id: 3, prompt: "Why does Linh like the mint?", options: ["It is tall.", "It smells fresh.", "It has red flowers.", "It tastes sweet."], answer: 1 },
          { id: 4, prompt: "What did the class make?", options: ["Soup", "Juice", "Sandwiches", "A cake"], answer: 2 },
          { id: 5, prompt: "What do pupils record?", options: ["Plant prices", "Butterfly colours and numbers", "Weather only", "Their homework"], answer: 1 }
        ]
      },
      {
        title: "A Helpful Robot",
        passage: "Tom's uncle works in a technology lab. He showed Tom a small robot called Pico. Pico can carry light boxes, follow a coloured line and say twenty simple sentences. It cannot climb stairs, so the engineers are designing new wheels for it. Tom pressed a green button and Pico brought him a bottle of water. Tom thinks robots are useful, but people must give them clear instructions.",
        questions: [
          { id: 6, prompt: "Where does Tom’s uncle work?", options: ["In a hospital", "In a technology lab", "At a farm", "In a bakery"], answer: 1 },
          { id: 7, prompt: "What can Pico follow?", options: ["A coloured line", "A bird", "A loud sound", "A bus"], answer: 0 },
          { id: 8, prompt: "Why are engineers designing new wheels?", options: ["Pico is too fast.", "Pico cannot climb stairs.", "Pico is too noisy.", "Pico cannot speak."], answer: 1 },
          { id: 9, prompt: "What did Pico bring Tom?", options: ["A book", "A bottle of water", "A light box", "A green wheel"], answer: 1 },
          { id: 10, prompt: "What does Tom think robots need?", options: ["Clear instructions", "More food", "Long holidays", "Warm clothes"], answer: 0 }
        ]
      },
      {
        title: "The Lost Scarf",
        passage: "On Saturday morning, Mai went to the book fair with her father. She wore a yellow scarf because the weather was chilly. After buying two storybooks, they had hot chocolate in a café. When Mai reached home, she noticed her scarf was missing. Her father phoned the café, but it was not there. Then Mai checked the car and found it under the front seat.",
        questions: [
          { id: 11, prompt: "Where did Mai go?", options: ["To a book fair", "To a zoo", "To a sports centre", "To a market"], answer: 0 },
          { id: 12, prompt: "Why did she wear a scarf?", options: ["It was windy and hot.", "The weather was chilly.", "The scarf was new.", "Her father asked her."], answer: 1 },
          { id: 13, prompt: "What did they drink?", options: ["Tea", "Orange juice", "Hot chocolate", "Milk"], answer: 2 },
          { id: 14, prompt: "Where was the scarf?", options: ["At the café", "Under the front seat", "At the book fair", "In her school bag"], answer: 1 },
          { id: 15, prompt: "Which happened first?", options: ["Mai found the scarf.", "Her father phoned the café.", "They bought storybooks.", "Mai reached home."], answer: 2 }
        ]
      },
      {
        title: "A Night at the Museum",
        passage: "Ben's class visited the city museum on Friday evening. They did not sleep there, but they stayed until nine o'clock for a special programme. A guide showed them dinosaur bones and old maps. Then the pupils used torches to find animal pictures in a dark gallery. Ben found seven pictures, more than anyone else. Before leaving, each pupil received a small postcard.",
        questions: [
          { id: 16, prompt: "When did the class visit?", options: ["Friday morning", "Friday evening", "Saturday evening", "Sunday afternoon"], answer: 1 },
          { id: 17, prompt: "Did they sleep at the museum?", options: ["Yes, all night.", "No, they did not.", "Only Ben did.", "The text does not say."], answer: 1 },
          { id: 18, prompt: "What did pupils use in the dark gallery?", options: ["Maps", "Phones", "Torches", "Candles"], answer: 2 },
          { id: 19, prompt: "How many pictures did Ben find?", options: ["Five", "Six", "Seven", "Nine"], answer: 2 },
          { id: 20, prompt: "What did each pupil receive?", options: ["A toy dinosaur", "A postcard", "An old map", "A torch"], answer: 1 }
        ]
      }
    ]
  },
  {
    id: 14,
    title: "Dạng 14. True / False Reading",
    shortTitle: "14. Đọc hiểu Đúng / Sai",
    instruction: "Đọc đoạn văn và chọn T (True - Đúng) hoặc F (False - Sai).",
    type: "grouped-tf",
    groups: [
      {
        title: "The Weather Station",
        passage: "Our class has a simple weather station in the playground. It has a thermometer, a rain gauge and a wind sock. Hoa checks the temperature at eight o'clock each morning. Nam measures rainwater after wet days. At the end of every week, the class makes a bar chart. In March, the wettest week had four rainy days.",
        questions: [
          { id: 1, prompt: "The weather station is indoors.", answer: "F" },
          { id: 2, prompt: "Hoa checks the temperature in the morning.", answer: "T" },
          { id: 3, prompt: "Nam measures rainwater every day.", answer: "F" },
          { id: 4, prompt: "The class makes a chart each week.", answer: "T" },
          { id: 5, prompt: "The wettest March week had four rainy days.", answer: "T" }
        ]
      },
      {
        title: "Grandma’s Market Bag",
        passage: "Grandma took a cloth bag to the market. She bought half a kilo of carrots, six eggs, a loaf of bread and two mangoes. She did not buy milk because there was some at home. The eggs were placed on top so they would not break. Grandma walked home slowly because the bag was heavy.",
        questions: [
          { id: 6, prompt: "Grandma used a plastic bag.", answer: "F" },
          { id: 7, prompt: "She bought six eggs.", answer: "T" },
          { id: 8, prompt: "She needed to buy milk.", answer: "F" },
          { id: 9, prompt: "The eggs were at the bottom of the bag.", answer: "F" },
          { id: 10, prompt: "The bag was heavy.", answer: "T" }
        ]
      },
      {
        title: "The Young Photographer",
        passage: "Leo received a small camera for his ninth birthday. He enjoys taking pictures of birds, but he never gets too close to their nests. On Sunday, he went to the lake with his sister. He photographed two ducks, a heron and three butterflies. His favourite picture was the heron standing beside the water.",
        questions: [
          { id: 11, prompt: "Leo is nine years old.", answer: "T" },
          { id: 12, prompt: "He takes photos inside birds’ nests.", answer: "F" },
          { id: 13, prompt: "He went to the lake alone.", answer: "F" },
          { id: 14, prompt: "He photographed three butterflies.", answer: "T" },
          { id: 15, prompt: "His favourite picture was of two ducks.", answer: "F" }
        ]
      },
      {
        title: "Library Rules",
        passage: "Pupils may borrow three books for two weeks. They must use quiet voices and keep food outside. Computers are available for homework, but games are not allowed. On Wednesdays, the library closes at four instead of five. Lost books must be reported to the librarian.",
        questions: [
          { id: 16, prompt: "Pupils may borrow five books.", answer: "F" },
          { id: 17, prompt: "Books can be kept for two weeks.", answer: "T" },
          { id: 18, prompt: "Food is allowed beside the computers.", answer: "F" },
          { id: 19, prompt: "The library closes earlier on Wednesdays.", answer: "T" },
          { id: 20, prompt: "Pupils should report lost books.", answer: "T" }
        ]
      }
    ]
  },
  {
    id: 15,
    title: "Dạng 15. Cross-Curricular & General Knowledge",
    shortTitle: "15. Kiến thức liên môn",
    instruction: "Chọn đáp án đúng nhất về Toán, Khoa học, Địa lý và Kỹ năng sống.",
    type: "mcq",
    questions: [
      { id: 1, prompt: "Which planet do we live on?", options: ["Mars", "Earth", "Venus", "Jupiter"], answer: 1 },
      { id: 2, prompt: "How many minutes are there in two hours?", options: ["60", "90", "120", "200"], answer: 2 },
      { id: 3, prompt: "A triangle has ___ sides.", options: ["two", "three", "four", "five"], answer: 1 },
      { id: 4, prompt: "Which animal is a mammal?", options: ["Dolphin", "Shark", "Octopus", "Trout"], answer: 0 },
      { id: 5, prompt: "Water turns into ice when it becomes very ___.", options: ["hot", "cold", "bright", "dry"], answer: 1 },
      { id: 6, prompt: "Which organ helps us breathe?", options: ["Lungs", "Stomach", "Bones", "Teeth"], answer: 0 },
      { id: 7, prompt: "A quarter of 20 is ___.", options: ["4", "5", "10", "15"], answer: 1 },
      { id: 8, prompt: "Which material is attracted to a magnet?", options: ["Iron", "Paper", "Glass", "Wood"], answer: 0 },
      { id: 9, prompt: "The Sun rises in the ___.", options: ["north", "south", "east", "west"], answer: 2 },
      { id: 10, prompt: "Which is the safest way to cross a busy road?", options: ["Run quickly", "Use a pedestrian crossing", "Close your eyes", "Follow a ball"], answer: 1 },
      { id: 11, prompt: "Plants take in water mainly through their ___.", options: ["flowers", "roots", "fruit", "seeds"], answer: 1 },
      { id: 12, prompt: "Which number is divisible by both 2 and 5?", options: ["15", "20", "27", "33"], answer: 1 },
      { id: 13, prompt: "A baby frog is called a ___.", options: ["cub", "calf", "tadpole", "chick"], answer: 2 },
      { id: 14, prompt: "Which object measures temperature?", options: ["Thermometer", "Compass", "Ruler", "Clock"], answer: 0 },
      { id: 15, prompt: "Recycling paper helps save ___.", options: ["trees", "clouds", "sand", "stars"], answer: 0 },
      { id: 16, prompt: "Which food group is rice mainly in?", options: ["Carbohydrates", "Fats only", "Vitamins only", "Water"], answer: 0 },
      { id: 17, prompt: "If the time is 2:45, it is ___.", options: ["a quarter past two", "a quarter to three", "half past two", "fifteen past three"], answer: 1 },
      { id: 18, prompt: "Which country has the capital city Bangkok?", options: ["Thailand", "Japan", "France", "Australia"], answer: 0 },
      { id: 19, prompt: "A hexagon has ___ sides.", options: ["five", "six", "seven", "eight"], answer: 1 },
      { id: 20, prompt: "What should you do first if you see smoke in a classroom?", options: ["Hide under a desk forever", "Tell an adult and leave safely", "Open every window alone", "Continue working"], answer: 1 }
    ]
  },
  {
    id: 16,
    title: "Dạng 16. Listening Tasks",
    shortTitle: "16. Nghe hiểu (Có loa đọc)",
    instruction: "Nhấn nút Loa để nghe máy đọc (tự động đọc 2 lần như đề thi thật), sau đó trả lời.",
    type: "listening",
    questions: [
      { id: 1, part: "Part A – Listen and choose", prompt: "What is her job?", transcript: "My aunt is a chef. She starts work at six and makes bread for breakfast.", kind: "mcq", options: ["Teacher", "Chef", "Nurse", "Driver"], answer: 1 },
      { id: 2, part: "Part A – Listen and choose", prompt: "Where will the children meet?", transcript: "Let’s meet at the school gate at eight fifteen. The bus will leave at half past eight.", kind: "mcq", options: ["At the school gate", "At the bus stop", "In the library", "Near the lake"], answer: 0 },
      { id: 3, part: "Part A – Listen and choose", prompt: "Which animal did Max see first?", transcript: "At the zoo, the first animal I saw was a tall giraffe. Later, I watched the monkeys.", kind: "mcq", options: ["A monkey", "A tiger", "A giraffe", "A bear"], answer: 2 },
      { id: 4, part: "Part A – Listen and choose", prompt: "What does the girl need?", transcript: "I have a ruler and two pens, but I forgot my notebook. May I borrow one?", kind: "mcq", options: ["A ruler", "A blue pen", "An eraser", "A notebook"], answer: 3 },
      { id: 5, part: "Part A – Listen and choose", prompt: "What is the weather like now?", transcript: "It was sunny this morning, but now heavy rain is falling.", kind: "mcq", options: ["Sunny", "Rainy", "Snowy", "Windy"], answer: 1 },

      { id: 6, part: "Part B – Listen and write ONE word or number", prompt: "The boy puts the apples in a ___.", transcript: "Please put the five apples in the basket, not in the box.", kind: "text", answers: ["basket"] },
      { id: 7, part: "Part B – Listen and write ONE word or number", prompt: "The swimming lesson starts at ___ o’clock.", transcript: "The swimming lesson begins at four o’clock and finishes at five.", kind: "text", answers: ["4", "four"] },
      { id: 8, part: "Part B – Listen and write ONE word or number", prompt: "The girl’s favourite school subject is ___.", transcript: "I like English, but Science is my favourite because we do experiments.", kind: "text", answers: ["science"] },
      { id: 9, part: "Part B – Listen and write ONE word or number", prompt: "The family will travel by ___.", transcript: "We wanted to go by car, but Dad bought train tickets.", kind: "text", answers: ["train"] },
      { id: 10, part: "Part B – Listen and write ONE word or number", prompt: "There are ___ puppies in the picture.", transcript: "Look at the picture. Two puppies are sleeping and one is playing, so there are three altogether.", kind: "text", answers: ["3", "three"] },

      { id: 11, part: "Part C – Listen and write T or F", prompt: "Tom feeds the fish before breakfast.", transcript: "Every morning, Tom feeds his fish before he eats breakfast.", kind: "tf", answer: "T" },
      { id: 12, part: "Part C – Listen and write T or F", prompt: "The red bus goes to the hospital.", transcript: "Take the blue bus to the hospital. The red one goes to the stadium.", kind: "tf", answer: "F" },
      { id: 13, part: "Part C – Listen and write T or F", prompt: "Mia bought a present for her brother.", transcript: "Mia chose a puzzle as a birthday present for her younger brother.", kind: "tf", answer: "T" },
      { id: 14, part: "Part C – Listen and write T or F", prompt: "The picnic is on Sunday.", transcript: "The picnic was planned for Sunday, but it has moved to Saturday.", kind: "tf", answer: "F" },
      { id: 15, part: "Part C – Listen and write T or F", prompt: "The speaker has never ridden a horse.", transcript: "I have ridden a bike and a camel, but I have never ridden a horse.", kind: "tf", answer: "T" },

      { id: 16, part: "Part D – Listen and choose the best response", prompt: "Listen and choose the best response.", transcript: "Would you mind closing the door?", kind: "mcq", options: ["Not at all.", "It is a door.", "I closed yesterday.", "Yes, I mind the room."], answer: 0 },
      { id: 17, part: "Part D – Listen and choose the best response", prompt: "Listen and choose the best response.", transcript: "How was your maths test?", kind: "mcq", options: ["It was quite difficult.", "It is on Tuesday.", "I like maths books.", "At ten o’clock."], answer: 0 },
      { id: 18, part: "Part D – Listen and choose the best response", prompt: "Listen and choose the best response.", transcript: "Excuse me, is this seat free?", kind: "mcq", options: ["Yes, you can sit here.", "It costs five pounds.", "No, I am not free.", "The seat is blue."], answer: 0 },
      { id: 19, part: "Part D – Listen and choose the best response", prompt: "Listen and choose the best response.", transcript: "Why don’t we visit the aquarium?", kind: "mcq", options: ["Great idea!", "Because it is water.", "I visited a fish.", "No, we don’t why."], answer: 0 },
      { id: 20, part: "Part D – Listen and choose the best response", prompt: "Listen and choose the best response.", transcript: "Could you repeat that, please?", kind: "mcq", options: ["Of course.", "I repeat yesterday.", "That is a repeat.", "Please could."], answer: 0 }
    ]
  }
];
