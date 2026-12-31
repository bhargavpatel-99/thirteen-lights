/* ------------------------------------------------------------------
   EVERY WORD NEELI READS IS IN THIS FILE.
   Change anything between the quotes, save, and refresh the page.

   For each memory:
     ask    what she sees before she plays
     how    the instruction
     title  what appears once the light is on
     when / where / note   the memory itself
     coupon   what she wins for finding the hidden heart in that picture

   PHOTOS: put pictures in the "photos" folder named 1.jpg, 2.jpg ... 13.jpg
   (the number matches the memory). They show up by themselves.
   ADDRESSES: anything under "where" with a zip code turns into a Google Maps link.
   MUSIC: put a song called music.mp3 next to index.html to use your own.
------------------------------------------------------------------- */
window.LOVE = {
  her: "Neeli",
  him: "Bhargav",

  intro: {
    title: "Neeli, pull the light on",
    text: "Every bulb on this string is a day from 2026. They are all waiting for you. Light all thirteen.",
    how: "Drag the cord down"
  },

  memories: [
    { ask: "Somebody has a message for you",
      how: "Drag the paper plane to the other window",
      title: "We started talking",
      when: "Sunday, March 22, 11:00 AM",
      where: "",
      note: "I didn't know it yet, but that was the minute my year began.",
      coupon: ["One good morning text", "Sent before you wake up. Every word typed by me."] },

    { ask: "This clock is moving too slowly",
      how: "Drag the long hand around to 2:26 PM",
      title: "I met you",
      when: "Sunday, May 24, 2:26 PM",
      where: "Marriott Springfield Downtown, 2 Boland Way, Springfield, MA 01115",
      note: "Sixty-three days after that first message, you came all the way to me. I still know the minute.",
      coupon: ["One date at 2:26 PM", "You pick the place. I will be early."] },

    { ask: "Deep breath. Now knock.",
      how: "Knock on the door three times",
      title: "I met your family",
      when: "Friday, June 12",
      where: "Centerville, Georgia",
      note: "I got to meet the people who made you who you are.",
      coupon: ["One dinner with your family", "I cook, I clean, I behave."] },

    { ask: "The best friend test",
      how: "Tap the pizza to add the toppings",
      title: "I met Divya",
      when: "Sunday, June 14",
      where: "Fritti, 309 N Highland Ave NE, Atlanta, GA 30307",
      note: "Your person is my people now. Divya, thank you for sharing her.",
      coupon: ["One pizza night", "Every topping is your choice. Divya can come too."] },

    { ask: "Careful, this one bites",
      how: "Press the heart and keep holding",
      title: "Your first love bite",
      when: "Saturday, June 20, 4:15 PM",
      where: "",
      note: "Yes, I remember the exact time. No, I am not sorry.",
      coupon: ["One free bite", "Anywhere you like. No complaints from me."] },

    { ask: "A very secret delivery",
      how: "Pull the tape from left to right",
      title: "Your ring came to my door",
      when: "Tuesday, July 14",
      where: "My home",
      note: "Two days later, I asked you to wear it.",
      coupon: ["One surprise at the door", "You will not know when."] },

    { ask: "We need your signature",
      how: "Write your name on the line",
      title: "We started the paperwork",
      when: "Thursday, July 16",
      where: "Peach County Courthouse, 205 W Church St #3732, Fort Valley, GA 31030",
      note: "The most romantic form I have ever filled out.",
      coupon: ["One won argument", "You sign, I agree. Valid even when you are wrong."] },

    { ask: "There is something under the sand",
      how: "Brush the sand away",
      title: "You said yes",
      when: "Thursday, July 16",
      where: "Smyrna Dunes Park, New Smyrna Beach, FL 32169",
      note: "A courthouse in Georgia and a beach in Florida, all in one day. I would live that day again tomorrow.",
      coupon: ["One long walk on a beach", "Phones stay in the car."] },

    { ask: "Hold on tight",
      how: "Press and hold to climb",
      title: "Our first vacation",
      when: "Friday, July 17",
      where: "Universal, Florida",
      note: "One day engaged, and already on a ride together.",
      coupon: ["One hand to squeeze", "On any ride, as hard as you want."] },

    { ask: "Let the light in",
      how: "Sweep across every piece of glass",
      title: "I married you",
      when: "Tuesday, July 21",
      where: "First Assembly Church, Warner Robins, 6040 Watson Blvd, Byron, GA 31008",
      note: "One hundred and twenty-one days after hello, with Pastor Richard beside us, you became my wife. Nothing I ever own will come close.",
      coupon: ["One slow dance", "In the kitchen, any night, to your song."] },

    { ask: "One wheel, two seats",
      how: "Drag the wheel around and around",
      title: "Our first country fair",
      when: "Saturday, October 17",
      where: "Georgia National Fair",
      note: "Married for eighty-eight days and still going on first dates.",
      coupon: ["One more country fair", "I carry the snacks."] },

    { ask: "This sign is missing something",
      how: "Drag the missing piece to where it belongs",
      title: "Dr. Neeli Patel",
      when: "Tuesday, November 3",
      where: "The NPTE, passed",
      note: "You earned every letter of it. I get to say “my wife is a doctor” for the rest of my life.",
      coupon: ["One day off, Doctor", "You rest. I do every chore in the house."] },

    { ask: "Help me with these candles",
      how: "Swipe across the flames to blow them out",
      title: "The best birthday of my life",
      when: "Wednesday, December 9",
      where: "",
      note: "How do you make a wish when you already got it?",
      coupon: ["One wish", "I already got mine, so this one is yours."] }
  ],

  /* The trips across the map. The number is the memory each trip leads to.
     ask / how   while she is moving
     banner      what the plane pulls behind it
     sign        the street sign waiting at the end
     place       the big words when she arrives
     go          the button that opens the memory */
  roads: {
    2:  { ask: "You came all the way to me", how: "Hold anywhere to fly. Slide to catch the hearts.", banner: "Neeli is on her way", sign: "2 Boland Way", place: "Springfield, Massachusetts", go: "Go inside" },
    3:  { ask: "My turn to come to you", how: "Boston to Georgia, to meet your family. Hold anywhere to fly.", banner: "Be cool, Bhargav", sign: "Centerville", place: "Centerville, Georgia", go: "Walk up to the door" },
    4:  { ask: "Now for your best friend", how: "Hold the road to go. Slide to catch the hearts. Tap to honk.", sign: "309 N Highland Ave", place: "Atlanta, Georgia", go: "Pull up a chair" },
    7:  { ask: "Boston to Georgia, with a ring", how: "Hold anywhere to fly. Try to act normal.", banner: "Do not tell Neeli", sign: "205 W Church St", place: "Fort Valley, Georgia", go: "Go sign something" },
    8:  { ask: "Same day. You drive.", how: "Hold the road to go. Get us to the beach by sunset.", sign: "Smyrna Dunes Park", place: "New Smyrna Beach, Florida", go: "Walk down to the sand" },
    9:  { ask: "One day engaged", how: "Hold the road to go. The rides are open.", sign: "Universal", place: "Orlando, Florida", go: "Get in line" },
    10: { ask: "You have a wedding to get to", how: "Hold the road to go. They can't start without you.", sign: "6040 Watson Blvd", place: "Byron, Georgia", go: "Walk in" },
    11: { ask: "Take your husband to the fair", how: "Hold the road to go. Don't mind the cans.", sign: "Georgia National Fair", place: "Perry, Georgia", go: "Find the big wheel" }
  },

  /* The button on the first screen that plays the whole story by itself */
  autoplay: "Play it all for me",

  /* The map she can open any time */
  map: { title: "Our map", text: "Every place you have lit so far, right where it really is.", how: "Tap a heart, or let me show you around" },

  /* The coupon book. One heart is hidden in every picture. */
  coupons: {
    hint: "Psst. There is a small heart hidden in every picture.",
    title: "Your coupon book",
    text: "Good for one each. They cost nothing and never expire.",
    empty: "Still hidden",
    use: "I'm using this one", used: "Used", undo: "Undo", keep: "Keep it"
  },

  /* The receipt near the end */
  receipt: {
    ask: "The bank has its own version of 2026",
    how: "Pull the receipt down to read mine",
    title: "I checked it twice",
    note: "Money was tight. The year was still full.",
    heading: "2026",
    lines: [
      ["Mar 22", "One first message"],
      ["May 24", "One 2:26 PM"],
      ["Jun 12", "One more family"],
      ["Jun 14", "One best friend, met"],
      ["Jun 20", "One love bite"],
      ["Jul 14", "One ring"],
      ["Jul 16", "Two signatures"],
      ["Jul 16", "One yes"],
      ["Jul 17", "One vacation"],
      ["Jul 21", "One wife"],
      ["Oct 17", "One country fair"],
      ["Nov 3", "One doctor in the house"],
      ["Dec 9", "One best birthday"]
    ],
    cash: ["Cash left over", "Not much"],
    total: ["Total", "Best year of my life"]
  },

  /* The very last screen */
  finale: {
    ask: "One last thing",
    how: "Tap the sky five times",
    letter: [
      "We didn't have much money this year. You know exactly how hard some of those months were.",
      "And 2026 is still the best year of my life, because it is the year I got you."
    ],
    close: "Happy New Year, my love."
  }
};
