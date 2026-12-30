export type InstructionSection = { heading: string; steps: string[] };

export const gameInstructions: Record<string, { objective: string; controls: string; sections: InstructionSection[]; win: string; mistakes?: string }> = {
  'perfect-sequence': {
    objective: 'Place the eight numbered cards in perfect ascending order.',
    controls: 'Tap the cards from 1 through 8. A correct card locks into the sequence. You can make two mistakes before the trial ends.',
    sections: [{ heading: 'READ THE CARDS', steps: ['The cards are shuffled every attempt.', 'Find the smallest number first, then continue one number at a time.', 'A correct choice turns green and cannot be selected again.'] }],
    win: 'Select all eight cards in ascending order.'
  },
  'impostor': {
    objective: 'Identify the infiltrator among six agents by solving a linked four-clue deduction.',
    controls: 'Compare each suspect’s badge, emblem and access code against the four relationships in the report. Each clue leaves multiple suspects possible; combine all four. You have three incorrect choices.',
    sections: [{ heading: 'SOLVE THE INFILTRATION', steps: ['Six agents each have a badge, emblem and access code.', 'Every clue compares the infiltrator with another named agent. Translate each statement into a rule and eliminate suspects who break it.', 'Do not guess from one clue: each clue deliberately leaves several suspects possible, and even any three clues are insufficient.', 'Only one agent satisfies all four clues. You may make two wrong choices; the third ends the investigation.'] }],
    win: 'Correctly identify the only suspect who satisfies all four linked clues.'
  },
  'colour-conspiracy': {
    objective: 'Memorise five differently coloured sigil flashes, then repeat their positions in reverse order.',
    controls: 'Press SHOW FIVE SIGILS and watch each sigil light up in its own distinct colour. When they stop, tap the positions in reverse order.',
    sections: [{ heading: 'THE SIGIL SEQUENCE', steps: ['The game tells you only to watch and memorise. Five sigils will light up one after another, each in a different colour.', 'When the sequence ends, all sigils look the same again.', 'Tap the five positions in the exact opposite order to the one shown. One incorrect choice ends the attempt.'] }],
    win: 'Repeat all five sigils in reverse order.'
  },
  'memory-dealer': {
    objective: 'Memorise a twelve-card hand, then find two cards that match a surprise instruction.',
    controls: 'Study the twelve playing cards for eight seconds. The cards then turn face down and a challenge appears. Tap the two positions that satisfy it.',
    sections: [{ heading: 'THE DEALER’S MEMORY TEST', steps: ['At first, the only instruction is: MEMORISE THE CARDS. The game does not reveal what you will be asked to find.', 'After eight seconds, the cards turn face down and a randomly generated challenge appears, such as FIND TWO ACES or FIND ONE QUEEN AND ONE SPADE.', 'Select exactly two positions that satisfy the challenge. The task only asks for a small subset of the hand, never every card.'] }],
    win: 'Find the two cards requested by the surprise challenge.'
  },
  'turning-rings': {
    objective: 'Turn three linked rings until all three red marks sit at the top, under the pointer.',
    controls: 'Tap SKULL, EYE or FLAME. Each wheel turns two rings clockwise at once. The numbers on each button show which rings move and how far.',
    sections: [
      { heading: '1 · HOW THE WHEELS MOVE', steps: ['SKULL: outer ring 1 step, middle ring 1 step.', 'EYE: middle ring 1 step, inner ring 3 steps.', 'FLAME: outer ring 2 steps, inner ring 1 step.'] },
      { heading: '2 · WHAT TO REMEMBER', steps: ['There are 8 steps in a full circle. A ring 6 steps past the top needs 2 more to get home.', 'You cannot turn backwards, and turns are limited, so think before you tap.', 'The order of your turns never matters, only how many times you press each wheel.'] },
      { heading: '3 · A WAY IN', steps: ['Press one wheel and watch which two marks move before you plan further.', 'Fixing one ring often disturbs another, so think about all three together.', 'Remember these rings. You may meet them again somewhere higher.'] }
    ],
    win: 'Bring all three marks to the top before your turns or the timer run out.',
    mistakes: 'Running out of turns loses the trial.'
  },
  'feather-fall': {
    objective: 'Jump the feathers over one another until only one is left.',
    controls: 'Tap a feather, then tap a glowing space. START AGAIN puts the board back.',
    sections: [
      { heading: '1 · HOW A FEATHER MOVES', steps: ['A feather jumps over a neighbouring feather into the empty space directly beyond it.', 'You can jump sideways or diagonally, along the straight lines of the triangle.', 'The feather you jumped over floats away, so each jump leaves one fewer.'] },
      { heading: '2 · A WAY IN', steps: ['You start with five feathers, so four jumps will win. Every available first jump still leaves a solvable board, but plan the later moves carefully.', 'Try not to leave a feather stranded on its own, far from the others.', 'Remember this board. You may meet a harder one somewhere higher.'] }
    ],
    win: 'Finish with a single feather on the board.',
    mistakes: 'Running out of jumps with more than one feather costs a chance. Losing all three chances loses the trial.'
  },
  'star-trail': {
    objective: 'Light every thread between the demon’s eyes exactly once, without lifting off.',
    controls: 'Tap an eye to begin, then tap each next eye along a thread. BEGIN AGAIN clears the trail.',
    sections: [
      { heading: '1 · HOW TO TRAVEL', steps: ['You can only move along a thread from the eye you are on.', 'A thread lights up once used and cannot be used again.', 'You may pass through the same eye more than once.'] },
      { heading: '2 · A WAY IN', steps: ['Where you start matters. Count the threads meeting at each eye.', 'An eye with an odd number of threads is where a journey has to start or finish.', 'Remember this pattern. You may meet a larger one somewhere higher.'] }
    ],
    win: 'Light every thread.',
    mistakes: 'Reaching a dead end with threads still dark costs a chance. Losing all three chances loses the trial.'
  },
  'domino-code': {
    objective: 'Build a chain using all nine dominoes, matching the touching pips.',
    controls: 'Tap a domino to add it to the chain. Rotate tiles when the matching end is facing the wrong way.',
    sections: [{ heading: 'CONNECT THE ENDS', steps: ['Start with the domino marked FIRST. Its direction is fixed.', 'Each new tile must touch the previous tile at a matching number.', 'Match the open end. Rotate a tile if its matching number is on the opposite side.', 'Use all nine dominoes exactly once.'] }],
    win: 'Place all nine dominoes in one unbroken matching chain.'
  },
  'dealers-grid': {
    objective: 'Complete the missing cards in a three-by-three grid using the row and column totals.',
    controls: 'Tap a missing square, choose a number card from 1 to 9, then press CHECK GRID.',
    sections: [{ heading: 'THE DEALER’S TABLE', steps: ['Use each number from 1 to 9 exactly once.', 'The row totals and column totals are shown below the grid.', 'The visible cards are fixed. Work out which numbers make every row and column add up to its target.'] }],
    win: 'Complete the grid so every row and column has the correct total.'
  },
  'entanglement': {
    objective: 'Bring twelve entangled orbs home on a turning 3D shape.',
    controls: 'Drag to turn the shape. Tap an orb, then an orb linked to it, to swap them.',
    sections: [
      { heading: '1 · ENTANGLED TWINS', steps: ['Each colour has two orbs, marked + and −, sitting on opposite sides of the shape.', 'Whenever you swap two orbs, the two orbs directly opposite swap as well.'] },
      { heading: '2 · HOME POSITIONS', steps: ['The ring around each corner shows the colour that belongs there, and its small badge shows + or −.', 'The ring turns solid when the right orb is home.'] }
    ],
    win: 'Get all twelve orbs home within 24 moves and before the timer ends.',
    mistakes: 'Using all 24 moves loses the trial. Reset restores the orbs but does not give moves back.'
  },

  'memory-poker': {
    objective: 'Memorise 16 playing cards, then choose the two that make the strongest five-card poker hand with the three shared cards.',
    controls: 'Study the 4 × 4 card grid for 20 seconds. When the cards turn over, tap two lettered positions and lock in your choice. You are playing against a rival; first to three hand wins takes the match.',
    sections: [
      { heading: '1 · MEMORISE THE GRID', steps: ['Sixteen cards from a standard deck are shown face up in a 4 × 4 grid for 20 seconds.', 'Remember both the value and suit of each card, and where it sits. Each position is labelled A to P once hidden.'] },
      { heading: '2 · BUILD YOUR POKER HAND', steps: ['Three shared cards are revealed below the grid. These are part of your final hand.', 'Choose two of the sixteen hidden positions. Those two cards plus the three shared cards make a five-card poker hand.', 'You have 60 seconds to select and lock in exactly two positions. You cannot change them after locking in.'] },
      { heading: '3 · WIN THE DUEL', steps: ['Your cards are revealed and compared with the rival’s hand.', 'Hands rank from strongest to weakest: straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, one pair, then high card.', 'If the hand categories match, compare the highest relevant card values and then kickers. Suits never break a tie.', 'Reach three hand wins before the rival, or have more hand wins after all five hands. A tied score after five hands is a loss.'] }
    ],
    win: 'Reach three hand wins before the rival. If neither player reaches three, the player with more wins after five hands wins; a tied score is a loss.',
    mistakes: 'Choose two hidden positions only. The three shared cards are automatically included in your hand.'
  },
  'fragments-of-memory': {
    objective: 'Recreate the hidden pattern of coloured symbols on the board.',
    controls: 'When the preview ends, tap a board square to select it, then tap a labelled colour button beneath the board to place that colour. Work through every square, then press CHECK.',
    sections: [
      { heading: '1 · STUDY THE PREVIEW', steps: ['A grid of coloured symbols is shown briefly. Memorise both the colour and the exact position of every symbol.', 'Empty-looking spaces are part of the pattern too. When the preview ends, the original pattern is hidden.'] },
      { heading: '2 · REBUILD THE GRID', steps: ['Tap one square on the board. A highlight shows which square is selected.', 'Tap one of the six labelled colour buttons: RED, GOLD, GREEN, BLUE, VIOLET or WHITE.', 'The chosen colour is placed in the selected square. The selection moves to the next square automatically when there is one.', 'To change a square, tap it again and choose a different colour.'] },
      { heading: '3 · CHECK YOUR ANSWER', steps: ['Fill every position, including positions that were empty in the preview if the game shows an empty option.', 'Press CHECK to submit the reconstruction. An incomplete board does not use a try. The first incorrect completed board is a warning; the second incorrect completed board costs 1 life. After losing a life, the board resets with a completely new pattern and a fresh preview. You get two tries on that new pattern.'] }
    ],
    win: 'Match the original pattern in every position before the level timer expires. Every two incorrect completed boards cost 1 life and generate a fresh pattern.'
  },
  'secret-code': {
    objective: 'Discover the hidden three-digit code. Each digit is different.',
    controls: 'Tap digits on the on-screen number pad to fill the three slots, then press SUBMIT GUESS. Tap a filled slot to erase that slot and everything after it.',
    sections: [
      { heading: '1 · ENTER A THREE-DIGIT GUESS', steps: ['The keypad contains digits 0 to 5.', 'Tap three different digits in the order you want to test them. A digit already used is disabled.', 'If you make a mistake, tap one of the filled code slots. That slot and the slots after it are cleared.'] },
      { heading: '2 · READ THE CLUES', steps: ['Press SUBMIT GUESS when all three slots are filled.', 'EXACT means a digit is correct and is in the correct position.', 'MISPLACED means a digit is in the secret code but is in a different position.', 'A digit that is not counted as exact or misplaced is not in the code. Use the feedback from every row to narrow down the possibilities.'] }
    ],
    win: 'Submit the exact three digits in the correct order before you run out of guesses.',
    mistakes: 'Digits cannot repeat. The order matters.'
  },
  'count-the-rectangles': {
    objective: 'Count every axis-aligned rectangle of adjacent cells whose values add up exactly to the target sum.',
    controls: 'Study the number grid and target. Enter your total using the number field or the minus and plus buttons, then press SUBMIT COUNT. You have three submissions; the third incorrect answer ends the trial.',
    sections: [
      { heading: '1 · WHAT COUNTS AS A RECTANGLE?', steps: ['A rectangle is any unbroken block of cells spanning one or more adjacent rows and one or more adjacent columns. Its sides follow the grid lines; diagonal shapes do not count.', 'A single cell is a rectangle. A horizontal strip, vertical strip or larger block is also a rectangle.', 'Add every number inside the rectangle. It is a match only when the sum equals the target shown above the grid.'] },
      { heading: '2 · COUNT EVERY DISTINCT POSITION', steps: ['Every different top-left and bottom-right corner pair is a separate rectangle.', 'Overlapping rectangles count separately. A small matching rectangle still counts even if it sits inside a larger one.', 'Do not count the same rectangle twice. Read its top-left and bottom-right corners in the normal top-to-bottom, left-to-right direction.', 'There are no empty rectangles and no diagonal rectangles. All values in this trial are positive whole numbers.'] },
      { heading: '3 · SUBMIT YOUR TOTAL', steps: ['Enter the number of matching rectangles, not the sum of their values.', 'You may change the number before submitting. Press SUBMIT COUNT when you are ready.', 'A wrong answer uses one of your three submissions. The feedback tells you how many remain, but does not reveal the correct total.', 'The correct total is revealed only after you clear or fail the trial.'] }
    ],
    win: 'Submit the exact number of distinct rectangles whose cell values sum to the target before time expires or you make three incorrect submissions.',
    mistakes: 'Remember that 1×1 cells count, overlaps count separately, and every contiguous rectangle is considered.'
  },
  'word-tower': {
    objective: 'Rearrange the scrambled letters to form the target word in 60 seconds. One incorrect submitted word fails the trial and costs one life.',
    controls: 'Tap each letter tile once to add it to the answer row. Tap a placed letter to undo the last choice, or use UNDO LAST / CLEAR LETTERS. Press SUBMIT WORD when every slot is filled.',
    sections: [
      { heading: '1 · BUILD YOUR ANSWER', steps: ['The letter rack contains all the letters you need, mixed into a new order.', 'Tap a letter in the rack. It moves into the answer row and becomes unavailable in the rack.', 'Use every letter exactly once. The answer row shows the order you have built.'] },
      { heading: '2 · EDIT AND SUBMIT', steps: ['Tap a letter in the answer row or press UNDO LAST to remove the most recently selected letter.', 'Press CLEAR LETTERS to empty the answer and start again.', 'SUBMIT WORD becomes available when the answer row contains the required number of letters.', 'You have one submission only: any incorrect word immediately fails the trial and costs one life. The trial timer is 60 seconds.'] }
    ],
    win: 'Submit the correct word using all the letters before the 60-second timer expires. One wrong submitted word or timeout fails the trial and costs one life.'
  },
  'higher-or-lower': {
    objective: 'Use the remaining numbers to identify whether HIGHER or LOWER has more possible outcomes.',
    controls: 'Compare the counts and percentages, then tap the direction with more unseen numbers. If the counts are equal, either answer is accepted.',
    sections: [
      { heading: '1 · READ THE CURRENT NUMBER', steps: ['The large card shows the current number from 1 to 13.', 'Each question uses a new number. Numbers already used are removed from the remaining pool.'] },
      { heading: '2 · COMPARE THE ODDS', steps: ['The LOWER panel counts every unseen number below the current number.', 'The HIGHER panel counts every unseen number above the current number.', 'The larger count is the more likely direction. There is no random next-card draw deciding whether you are right.'] },
      { heading: '3 · CHOOSE THE BETTER ODDS', steps: ['Tap HIGHER or LOWER to select the direction with more remaining possibilities.', 'If both counts are equal, either choice is correct.', 'There are five questions. You may make two incorrect guesses and still continue; the third incorrect guess ends the attempt.'] }
    ],
    win: 'Answer at least three of the five probability questions correctly. Every incorrect guess costs one life immediately; a third incorrect guess ends the attempt and forces you to restart with a new set of numbers.'
  },
  'lights-out': {
    objective: 'Switch off every light on the 3 × 3 board.',
    controls: 'Tap a square to press it. A press flips that square and the squares directly above, below, left and right of it.',
    sections: [
      { heading: '1 · UNDERSTAND A PRESS', steps: ['Each press flips up to five lights: the square you tap and its four neighbours. Squares on an edge have fewer neighbours.', 'Pressing the same square twice cancels out, so the order of your presses never matters. Only which squares you press an odd number of times counts.'] },
      { heading: '2 · WORK ROW BY ROW', steps: ['Start by looking for presses that change several lit squares at once. On this smaller board, test how each press affects its cross of up to five squares, then use the BEST POSSIBLE count as a guide.', 'Trying squares at random almost never works. Work out what each press will do before you tap it.'] },
      { heading: '3 · BEAT THE PAR', steps: ['BEST POSSIBLE shows the fewest presses needed to clear this board. You only need to switch every light off; you do not need to match the best score.'] }
    ],
    win: 'Every light on the board must be off before time expires.',
    mistakes: 'There is no penalty for extra presses, but each one can undo earlier work.'
  },
  'mini-sudoku': {
    objective: 'Fill the 6 × 6 grid so every row, column and 2 × 3 box contains the numbers 1 to 6 exactly once.',
    controls: 'Tap an empty square, then tap a number on the keypad. ERASE clears the selected square. Given numbers cannot be changed.',
    sections: [
      { heading: '1 · THE RULES', steps: ['Each row holds 1 to 6 once. Each column holds 1 to 6 once. Each of the six 2 × 3 boxes (marked by the thicker lines) holds 1 to 6 once.', 'Squares that clash with another square turn red.'] },
      { heading: '2 · FIND FORCED SQUARES', steps: ['Look for a square where five of the six numbers already appear in its row, column or box. Only one number is left for it.', 'Look for a number that has only one possible square left in a row, column or box.', 'The puzzle has exactly one solution and never needs guessing.'] }
    ],
    win: 'Complete the grid so that no number repeats in any row, column or box.',
    mistakes: 'A wrong number may not turn red straight away. If a later square seems impossible, an earlier entry is wrong.'
  },
  'color-link': {
    objective: 'Connect all four matching colour pairs, route around both obstacles, and cover every open square exactly once.',
    controls: 'On the larger 6 × 6 board, start on a coloured endpoint and drag through neighbouring squares to its matching endpoint. On touchscreens, keep your finger down while dragging. You can also tap the squares one by one.',
    sections: [
      { heading: '1 · CHOOSE A PAIR', steps: ['There are four colour pairs, each with two endpoint dots. A pair label below the board identifies its start and finish.', 'Press and hold either endpoint of a pair to begin drawing its route. You can also tap the pair label and then tap one of its endpoints.'] },
      { heading: '2 · DRAW A CONTINUOUS ROUTE', steps: ['Move one square at a time: horizontally or vertically to a square directly beside the current square.', 'Drag across the board, or tap each next square in sequence. The coloured line shows the route being drawn.', 'Continue until you reach the matching endpoint of that same colour.', 'You cannot jump diagonally, cross another route, use another pair’s endpoint, or revisit an earlier square in the same route.', 'To undo the most recent step while drawing, move back to the previous square. Use the pair label to clear and redraw that route.'] },
      { heading: '3 · AVOID THE OBSTACLES AND COVER THE BOARD', steps: ['The two dark striped squares with crosses are blocked obstacles. No route may pass through either one.', 'Connecting all four pairs is not enough: every one of the other 34 squares on the 6 × 6 board must belong to exactly one route. Routes cannot overlap.'] }
    ],
    win: 'All four pairs must be connected and all 34 open squares covered exactly once, with no gaps, overlaps or crossings.'
  },
  'black-box': {
    objective: 'Use a limited number of laser readings to identify the exact positions of the three hidden atoms in the 5 × 5 box.',
    controls: 'There are 20 possible entry points, but you may fire only 10 lasers. Choose entries carefully, then tap three grid squares and submit your guess. You may submit after any shot; a wrong answer ends the trial.',
    sections: [
      { heading: '1 · CHOOSE YOUR laserS', steps: ['There are exactly three hidden atoms in the 5 × 5 grid. They stay in the same places throughout the trial.', 'There are 20 numbered entry points around the edge, but you have a maximum of 10 shots. Each entry point can be used only once.', 'You do not need to use all 10 shots. Choose entries that are likely to distinguish between the remaining possible layouts.'] },
      { heading: '2 · UNDERSTAND THE READINGS', steps: ['HIT: the laser struck an atom somewhere along its route and was absorbed. This does not tell you which square contained the atom.', 'EXIT N: the laser was deflected by an atom beside its path and eventually left through numbered entry point N. Compare the entry and exit numbers.', 'RETURN: the laser was turned back to its starting point. This does not identify a specific atom square.', 'The laser log records the result for each entry. A reading is a clue about the whole route, not a marker for an atom at the entry point.'] },
      { heading: '3 · DEDUCE AND SUBMIT', steps: ['POSSIBLE LAYOUTS shows how many three-atom arrangements still agree with every laser reading so far.', 'Choose new entries to reduce that number. When it reaches 1, the readings identify one unique arrangement and your answer is certain.', 'You may submit your three selected squares after any shot, even while more than one layout remains. This is a guess, so submit early only if you are confident.', 'A wrong submission ends the trial. Tap a selected square again to unmark it; you must mark exactly three atoms.'] }
    ],
    win: 'Correctly identify all three hidden atom positions before using more than 10 laser shots.',
    mistakes: 'HIT is not a coordinate: it means an atom was struck somewhere along the laser route. Selecting three squares is only correct if they are the actual hidden atom locations.'
  },
  'virus-game': {
    objective: 'Use the players’ statements and truth rules to identify the two infected players.',
    controls: 'Read every player card. Tap SELECT AS INFECTED on exactly two players, then press SUBMIT ACCUSATION.',
    sections: [
      { heading: '1 · READ EACH PLAYER CARD', steps: ['Each card shows a player name, their truth rule and their statements.', 'ALWAYS TRUTHFUL means every statement by that player is true.', 'ALWAYS LIES means every statement by that player is false.', 'ALTERNATES means that player switches between truthful and false statements in the order shown.'] },
      { heading: '2 · SOLVE THE LOGIC', steps: ['Treat each statement as a claim about the players. Check whether it can be true or false under the speaker’s rule.', 'Use statements that refer to one another to eliminate impossible combinations.', 'Every player is mentioned by someone. Use the full set of statements rather than judging a card in isolation.'] },
      { heading: '3 · MAKE YOUR ACCUSATION', steps: ['Tap SELECT AS INFECTED on the two people you believe are infected. Selected cards are highlighted.', 'Tap a selected card again to remove that person from your selection.', 'When exactly two players are selected, press SUBMIT ACCUSATION.'] }
    ],
    win: 'Select the exact two infected players and submit the accusation.'
  },
  'scale-game': {
    objective: 'Find the one counterfeit coin. It is heavier than every genuine coin.',
    controls: 'Choose ADD TO LEFT or ADD TO RIGHT, then tap coin numbers to place them on that pan. Press WEIGH SELECTED COINS when both pans contain the same number of coins.',
    sections: [
      { heading: '1 · PLACE COINS ON THE PANS', steps: ['The coin rack lists the numbered coins. Choose which pan you are filling with ADD TO LEFT or ADD TO RIGHT.', 'Tap a coin number to add it to the selected pan. Tap it again to remove it.', 'A coin cannot be on both pans at once; moving it to one side removes it from the other.', 'Both pans must contain the same number of coins before a weighing can be submitted.'] },
      { heading: '2 · INTERPRET THE RESULT', steps: ['Press WEIGH SELECTED COINS to compare the pans. The result tells you whether the left pan is heavier, the right pan is heavier, or the pans balance.', 'Use that information to eliminate coins that cannot be the heavier counterfeit.', 'You have at most three weighings. Think about how to divide the remaining suspects before using each one.'] },
      { heading: '3 · IDENTIFY THE COIN', steps: ['After at least one weighing, use the IDENTIFY buttons to nominate the counterfeit coin.', 'Choose carefully: the counterfeit is heavier, not lighter.'] }
    ],
    win: 'Identify the single heavier counterfeit coin within three weighings.'
  },
  'knights-tour': {
    objective: 'Visit all 25 squares on the board using the movement of a chess knight. Every square must be visited exactly once.',
    controls: 'The starting square is fixed. Tap a square that is a legal knight move from your current position. Visited squares cannot be selected again.',
    sections: [
      { heading: '1 · LEARN THE KNIGHT MOVE', steps: ['A knight moves two squares in one direction and then one square at a right angle.', 'The move can be made in any of the eight L-shaped directions, provided the destination is on the board.'] },
      { heading: '2 · PLAN THE TOUR', steps: ['Start from the numbered first square.', 'Each new move must land on an unvisited square. You cannot jump to a square that is not a legal knight move.', 'Think ahead: avoid leaving isolated squares that the knight can no longer reach.'] }
    ],
    win: 'Visit all 25 squares exactly once.'
  },
  'devils-die': {
    objective: 'Roll the die into the fire so that it arrives with the skull on top.',
    controls: 'Press the arrows to tip the die one square at a time.',
    sections: [
      { heading: '1 · HOW THE DIE ROLLS', steps: ['Rolling moves the faces round, just like a real die.', 'The model shows the top, near and right faces, and the line above it says where the skull is.', 'Grey stones cannot be rolled onto.'] },
      { heading: '2 · A WAY IN', steps: ['Reaching the fire is not enough: the skull must be on top when you get there.', 'Rolling a loop round four squares turns the faces without taking you far.', 'Rolls are limited, so think before you tip.'] }
    ],
    win: 'Stop on the fire with the skull uppermost before your rolls or the timer run out.',
    mistakes: 'Running out of rolls loses the trial.'
  },
  'count-the-cubes': {
    objective: 'Count every individual cube across a dense field of vertical stacks.',
    controls: 'Inspect all 25 stacks as the sculpture rotates, add their heights and enter the grand total within 90 seconds. You have three attempts; the timer continues between attempts.',
    sections: [
      { heading: '1 · COUNT THE FIELD', steps: ['The board contains a 5 × 5 field of separate stacks.', 'Each stack contains between three and seven cubes. The stacks are deliberately varied.', 'Count each stack from bottom to top, keep a running subtotal and make sure you have included all 25 stacks.'] },
      { heading: '2 · SUBMIT THE TOTAL', steps: ['Enter one whole-number total.', 'You have 90 seconds and three attempts. The first two incorrect totals allow a retry; the third incorrect total ends the trial.'] }
    ],
    win: 'Submit the exact total number of cubes.'
  },
  'equation-pyramid': {
    objective: 'Find seven missing bricks in a six-level equation pyramid.',
    controls: 'Type the seven missing values directly into their positions in the pyramid, then press CHECK PYRAMID. You have 45 seconds and three checks.',
    sections: [
      { heading: '1 · UNDERSTAND THE RULE', steps: ['Every brick is the sum of the two bricks directly beneath it.', 'Work upwards from the bottom row: add neighbouring values to calculate the brick above them.'] },
      { heading: '2 · COMPLETE THE PYRAMID', steps: ['Seven bricks are hidden across the six levels.', 'Use addition and subtraction across the pyramid. Missing bricks depend on one another across different levels, so work both upwards and backwards.', 'Enter all seven values and check them together. Three incorrect checks end the trial. Hints are disabled for this challenge.'] }
    ],
    win: 'Enter all seven missing numbers correctly within 45 seconds.'
  },
  'cooperative-puzzle': {
    objective: 'Fill the whole silhouette with all of the pentomino pieces, with no gaps and no overlaps.',
    controls: 'Drag pieces from the rack onto the silhouette. Drag placed pieces to move them. Use ROTATE and FLIP to change their shape.',
    sections: [
      { heading: '1 · READ THE SILHOUETTE', steps: ['The shape is different every attempt. Its area equals the combined area of all the pieces, so every square must be covered exactly once.', 'Look for corners and narrow gaps first: only one or two pieces can fill them.'] },
      { heading: '2 · PLACE THE PIECES', steps: ['Every piece can be turned and flipped; ROTATE / FLIP cycles through each distinct orientation.', 'The preview shows the shape. Its top-left square lands on the square you tap.', 'A placement is rejected if it leaves the silhouette or overlaps a piece. Pick pieces up and move them freely; only the timer can end the attempt.'] }
    ],
    win: 'Place every piece so the silhouette is completely covered.'
  },
  'magic-square-49': {
    objective: 'Complete a 7 × 7 magic square in which every row, column and long diagonal totals 100.',
    controls: 'Fill the eight empty cells with whole numbers, then press CHECK MAGIC SQUARE.',
    sections: [
      { heading: '1 · UNDERSTAND THE MAGIC TOTAL', steps: ['Every cell contains either 14 or 15; eight cells are hidden.', 'Each row and each column must add to 100.', 'The two long diagonals must also add to 100.'] },
      { heading: '2 · COMPLETE THE GRID', steps: ['Eight cells are hidden. The other 41 numbers are fixed clues.', 'Use the row, column and diagonal totals to calculate the missing values.', 'Enter all eight numbers before checking the square.'] }
    ],
    win: 'Enter all eight missing numbers correctly.'
  },
  'secret-number': {
    objective: 'Find the hidden whole number between 1 and 100. IMPORTANT: exactly one of your first four guesses receives a false higher/lower clue. You are not told which one. All other directional clues and every correct-answer message are truthful.',
    controls: 'Tap the number field, type a whole number, then press GUESS. On a phone, the numeric keypad opens automatically.',
    sections: [
      { heading: '1 · ENTER A NUMBER', steps: ['Choose a whole number within the displayed range (initially 1 to 100).', 'Type it into the number field and press GUESS.', 'Your guess is added to the history with feedback telling you to go higher, go lower, or confirming a correct answer.'] },
      { heading: '2 · INTERPRET THE CLUES', steps: ['Use the higher/lower feedback to narrow the possible range.', 'Exactly one higher/lower clue is false, and it is among your first four guesses. Do not assume every directional clue is truthful.', 'A correct guess is always truthful. Keep track of which clue could be the lie and use the remaining information consistently.'] }
    ],
    win: 'Enter the exact hidden number within your available guesses. You may spend one life once to add five more guesses.'
  },
  'zoo': {
    objective: 'Place all nine animals into ecologically suitable forest, water and savannah enclosures using the logic clues.',
    controls: 'For each animal, tap FOREST, WATER or SAVANNAH. Unsuitable habitats are disabled. You can change any assignment before the puzzle is complete.',
    sections: [
      { heading: '1 · CHECK SUITABILITY', steps: ['Each animal lists the habitats in which it can realistically live.', 'A disabled habitat is not a valid option for that species.', 'Each of the three enclosures must contain exactly three animals.'] },
      { heading: '2 · USE THE LOGIC CLUES', steps: ['Clues tell you which animals share an enclosure, which are separated, and which habitat an animal occupies or cannot occupy.', 'Combine the clues with the suitability list and the three-animal capacity limit.', 'You may revise any assignment before all nine animals are correctly placed.'] }
    ],
    win: 'Assign all nine animals to their correct suitable habitats.'
  },
  'rules-race': {
    objective: 'Discover the mathematical rule behind the displayed sequence and enter the missing next number.',
    controls: 'Tap the Next number field, type a whole number, then press SUBMIT.',
    sections: [
      { heading: '1 · STUDY THE SEQUENCE', steps: ['Read the numbers from left to right. The question mark is the next term in the sequence.', 'Look for a consistent rule: for example, adding or subtracting a fixed amount, multiplying, alternating operations, or a relationship between successive terms.'] },
      { heading: '2 · TEST YOUR ANSWER', steps: ['Enter a whole number in the Next number field.', 'Press SUBMIT to check it. If it is wrong, the game reports how many attempts remain.', 'Use the feedback and the full sequence to refine the rule.'] }
    ],
    win: 'Enter the exact next term before you use all available attempts.'
  },
  'number-wall': {
    objective: 'Complete the number wall by calculating the missing brick or bricks shown in this trial.',
    controls: 'Enter the missing value or values shown on the board, then press the matching CHECK or SUBMIT button.',
    sections: [
      { heading: '1 · UNDERSTAND THE WALL', steps: ['Each brick rests on two bricks directly beneath it.', 'The value of a brick is the sum of the two bricks immediately below it. The final-table version uses a wider five-brick base.', 'Work upwards from the bottom row, combining neighbouring values to calculate the row above.'] },
      { heading: '2 · COMPLETE THE WALL', steps: ['Some trials hide two bricks; the final-table trial hides the top brick.', 'For a missing middle brick, add the two values directly beneath it. For the top brick, keep working upwards until only one value remains.', 'Enter the value or values requested by the current board.'] }
    ],
    win: 'Submit the exact missing value or values before your attempts run out.'
  },
  'balance-mancala': {
    objective: 'Finish with more seeds in YOUR STORE than the AI has in its store. You do not need to empty every pit yourself.',
    controls: 'Tap any non-empty pit on the bottom row. Seeds are dealt one at a time around the board. The AI moves automatically after your turn, unless you earn an extra turn.',
    sections: [
      { heading: '1 · KNOW THE BOARD', steps: ['The six small pits along the BOTTOM are yours. The six small pits along the TOP belong to the AI.', 'The large bowl at the bottom-right is YOUR STORE. The large bowl at the top-left is the AI STORE. Seeds in these large bowls are your scores.', 'You can only pick up seeds from one of your own bottom pits.'] },
      { heading: '2 · HOW SEEDS MOVE', steps: ['Tap one of your bottom pits. Pick up every seed in it; that pit becomes empty.', 'Move anti-clockwise, dropping ONE seed into each next small pit. On your bottom row this means moving LEFT to RIGHT. Then move along the top row RIGHT to LEFT.', 'When you reach YOUR STORE, drop one seed into it. Then continue along the top row. NEVER drop a seed into the AI STORE: skip it and continue to the next pit.', 'Keep going around the board until every seed in your hand has been placed. You do not choose where individual seeds go.'] },
      { heading: '3 · EXTRA TURN', steps: ['Look at the very last seed you place. If it lands in YOUR STORE, you immediately take another turn. The AI does not move between your turns.', 'If a pit contains four seeds and you tap your PIT 3, they go into PIT 4, PIT 5, PIT 6, then YOUR STORE. That final seed earns you another turn. The final-table challenge starts with five seeds per pit.'] },
      { heading: '4 · CAPTURE — A STANDARD RULE', steps: ['A capture happens only when BOTH things are true: your final seed lands in a pit on YOUR bottom row that was empty, AND the pit directly opposite on the AI row contains at least one seed.', 'You then take the single seed you just placed PLUS every seed in the opposite pit. All of those seeds go straight into YOUR STORE. The two pits become empty.', 'Example: your final seed lands in your empty PIT 2, and the opposite AI PIT 5 contains 3 seeds. You take all 4 seeds (your 1 + their 3) and put them in YOUR STORE.', 'If your final seed lands in a pit that already had seeds, or the opposite pit is empty, there is NO capture. A capture does not happen just because you land opposite an AI pit.'] },
      { heading: '5 · HOW TO WIN', steps: ['After your move, the AI takes its turn automatically — unless you earned an extra turn.', 'The game ends when either side has no seeds left in its six small pits. Any seeds remaining on the other side are swept into that player’s store.', 'The player with the most seeds in their store wins. If the stores are tied, the trial is not cleared. Focus on earning extra turns and capturing seeds; you do not need to win every move.'] }
    ],
    win: 'Finish with more seeds in YOUR STORE than the AI has in its store. A tied store total is a loss for the trial.',
    mistakes: 'Remember: an extra turn requires your last seed to land in YOUR STORE. A capture requires your last seed to land in an empty pit on YOUR side, with seeds in the directly opposite pit.'
  },
  'divine-test': {
    objective: 'Choose the one statement that is true. The other two statements are false.',
    controls: 'Read all three claims, then tap the single claim you believe is true. Your choice is submitted immediately, so do not tap until you have reasoned it through.',
    sections: [
      { heading: '1 · TEST EACH CLAIM', steps: ['There are three statements. Exactly one is true and exactly two are false.', 'Consider what would happen if Claim 1 were true. Check whether that would force either of the other claims to be true or false.', 'Repeat the same reasoning for Claim 2 and Claim 3. Reject any possibility that creates more than one true statement or no true statements.'] },
      { heading: '2 · LOCK IN YOUR ANSWER', steps: ['When you have identified the only claim consistent with the rule, tap that claim once.', 'This is a single-choice decision. Treat the tap as your final answer.'] }
    ],
    win: 'Select the only claim that can be true while the other two are false.'
  },
  'laying-grass': {
    objective: 'Tile the 5 × 5 lawn with twelve two-square turf strips while leaving the centre pond uncovered.',
    controls: 'Tap one empty lawn square, then tap an empty square directly beside it to lay a strip. Use UNDO LAST to remove the most recent strip or clear a selected square.',
    sections: [
      { heading: '1 · THE LAWN', steps: ['The board is 5 × 5, giving 25 squares in total.', 'The centre square is a stone pond and must remain uncovered.', 'That leaves 24 lawn squares to cover.'] },
      { heading: '2 · LAY THE STRIPS', steps: ['Each strip covers exactly two orthogonally adjacent squares — side by side or one above the other.', 'Lay exactly twelve strips. They cannot overlap, cross the pond or extend outside the board.', 'You have four placement errors before the trial fails.'] }
    ],
    win: 'Cover all 24 lawn squares with twelve valid strips and leave the pond clear.'
  },
  'treasure-island': {
    objective: 'Find the length of the shortest safe route from the start to the treasure without stepping on a reef.',
    controls: 'Tap an adjacent square on the map to move your explorer. Avoid the dark reef squares. Use UNDO LAST MOVE to backtrack if needed.',
    sections: [
      { heading: '1 · READ THE MAP', steps: ['Columns run A to E from left to right. Rows run 1 to 5 from bottom to top.', 'Begin at A1 and finish at E5. The listed reef squares are blocked and cannot be entered.'] },
      { heading: '2 · FIND THE SHORTEST ROUTE', steps: ['You may move one square up, down, left or right per move. Diagonal moves are not allowed.', 'Avoid every reef. A route that reaches the treasure is not necessarily the shortest route.', 'Reach the treasure in the exact shortest number of moves. Use the on-screen move counter to track your route.'] }
    ],
    win: 'Reach E5 by the shortest safe route without stepping on a reef.'
  },
  'big-or-small': {
    objective: 'Compare the probability of rolling a high total or a low total with two fair six-sided dice.',
    controls: 'Count the equally likely dice combinations in the matrix, select HIGH or LOW, then press LOCK IN CHOICE.',
    sections: [
      { heading: '1 · COUNT OUTCOMES', steps: ['There are 36 equally likely ordered outcomes when two fair six-sided dice are rolled.', 'HIGH means a total of 7 or more. LOW means a total of 6 or less.'] },
      { heading: '2 · COMPARE THE CHANCES', steps: ['Count the combinations for each category. Do not count totals as if they were equally likely: a total of 7 has more combinations than a total of 2.', 'Choose the category with more possible outcomes.'] }
    ],
    win: 'Submit the category with the higher probability.'
  },
  'equation-traffic-light': {
    objective: 'Deduce the different whole-number values represented by the three or four traffic-light colours shown.',
    controls: 'Use the displayed equations to solve every colour shown. The harder final-table version includes BLUE. Enter one number for each colour, then press CHECK SIGNALS.',
    sections: [
      { heading: '1 · READ THE RULES', steps: ['The same colour always represents the same number.', 'Every colour is a whole number from 1 to 9, and no two colours share a value.', 'Equations add, subtract or multiply colours. Exactly one set of values satisfies all of them.'] },
      { heading: '2 · COMBINE THE CLUES', steps: ['No equation gives a colour away on its own, so list the number pairs that fit a product or total.', 'Test those pairs against the other equations to rule options out.', 'Enter each colour value separately. You have three checks.'] }
    ],
    win: 'Submit the correct value for every colour shown.'
  },
  'knights-route': {
    objective: 'Mentally calculate the minimum number of knight moves needed to reach the destination without landing on any blocked square.',
    controls: 'The board is deliberately non-interactive. Do not try to move the knight. Study the start, destination and blocked squares, then enter the fewest legal knight moves and press CHECK ANSWER.',
    sections: [
      { heading: '1 · UNDERSTAND THE KNIGHT MOVE', steps: ['A knight moves exactly two squares horizontally and one vertically, or two vertically and one horizontally.', 'A knight can jump over other squares, but cannot land on a blocked square.'] },
      { heading: '2 · VISUALISE THE SHORTEST ROUTE', steps: ['The knight stays fixed on its starting square. You cannot move it, trace a route or use the board to test moves.', 'Several direct-looking routes are blocked. Consider the squares the knight could reach after each move and plan around the obstacles.', 'Enter the minimum number of moves from the start to the destination. Count only knight moves, not the squares jumped over.'] }
    ],
    win: 'Enter the correct minimum number of legal knight moves.'
  },
  'colour-block-jam': {
    objective: 'Clear all 23 coloured shapes from the congested eight-by-eight grid. Match each piece to its colour exit; green has a wider three-square opening.',
    controls: 'Drag any shape horizontally or vertically, or focus it and use the arrow keys. A shape slides as far as the clear path allows. Shapes cannot rotate, jump, push, overlap or leave through a different colour exit. A shape clears automatically when it enters its matching exit from the correct direction.',
    sections: [
      { heading: '1 · READ THE GRID', steps: ['The board is eight squares wide and eight squares high. It now contains 23 pieces, including larger bars and multi-square shapes.', 'RED leaves through the LEFT edge, BLUE through the RIGHT edge, YELLOW through the TOP and GREEN through the BOTTOM.', 'Red, blue and yellow exits are two squares wide. The GREEN exit is three squares wide, allowing the larger green pieces to escape.'] },
      { heading: '2 · SLIDE THE SHAPES', steps: ['Drag a piece in the direction you want it to travel. You can also focus a piece and use the arrow keys.', 'Pieces can slide up, down, left or right. They stop when another piece or the board edge blocks the way.', 'Pieces never rotate, jump over one another or push other pieces. The board is more congested, so clearances and move order matter.'] },
      { heading: '3 · CLEAR THE MATCHING EXIT', steps: ['A piece only leaves when it moves outwards into its own colour exit: red left, blue right, yellow up or green down.', 'A piece touching an edge is not enough. Sliding along the edge or reaching the wrong exit will not clear it.', 'The whole edge of a shape that meets the exit must fit inside that colour opening. Plan the order so larger shapes have room to manoeuvre.'] }
    ],
    win: 'Clear all 23 pieces through their matching exits before the level timer expires.'
  },
  'gyul-hap': {
    objective: 'Reconstruct the unique 8×8 binary pattern from its row-run clues, column-run clues and four region totals.',
    controls: 'Tap a square to cycle through filled, empty and unknown. Classify all 64 squares, then press CHECK GRID. You can change any square before a correct solution is submitted.',
    sections: [
      { heading: '1 · READ THE RUN CLUES', steps: ['Each row clue lists the lengths of its consecutive filled runs from left to right. Each column clue works from top to bottom.', 'A clue such as 3 · 1 · 2 means three filled squares, at least one empty square, one filled square, at least one empty square, then two filled squares.', 'A single 0 means the entire row or column is empty.'] },
      { heading: '2 · USE THE REGION TOTALS', steps: ['The board is divided into four 4×4 regions: A and B on top, C and D below.', 'Each region total tells you exactly how many filled squares it contains.', 'A row deduction can constrain a region total; a region total can then constrain the crossing columns. Keep all three clue types in play.'] },
      { heading: '3 · CLASSIFY AND CHECK', steps: ['Tap each square to cycle: filled, empty, unknown. Filled squares show a solid dot; empty squares show a cross.', 'You must classify all 64 squares before checking.', 'A wrong complete grid is not an instant failure. Revisit the deductions and change any square, then check again.'] }
    ],
    win: 'Correctly reconstruct every filled and empty square in the hidden pattern.'
  },
  'blind-gomoku': {
    objective: 'Win a game of five-in-a-row while remembering which identical-looking stones are yours.',
    controls: 'Tap an empty intersection to place your stone. The opponent responds automatically. All stones look identical, so remember your own moves. Make five of your stones in an unbroken line horizontally, vertically or diagonally.',
    sections: [
      { heading: '1 · PLACE YOUR STONES', steps: ['You move first on the 9×9 board. Tap any empty square to place a stone.', 'The opponent then places a stone automatically.'] },
      { heading: '2 · REMEMBER OWNERSHIP', steps: ['After placement, both players’ stones look exactly the same.', 'You must remember which positions you played. There are no colours or symbols to identify ownership.'] },
      { heading: '3 · MAKE FIVE IN A ROW', steps: ['Connect five of your own stones horizontally, vertically or diagonally.', 'If the opponent connects five first, the trial is lost.'] }
    ],
    win: 'Make an unbroken line of five of your own stones before the opponent.'
  },
  'montage': {
    objective: 'Memorise twelve human portraits and match all six pairs of identical faces.',
    controls: 'Study all twelve portraits for ten seconds. When they turn over, match all six pairs before the 45-second matching timer expires.',
    sections: [
      { heading: '1 · STUDY THE MONTAGE', steps: ['Twelve human portraits appear in a 4 × 3 grid. There are six pairs of identical faces, shuffled into different positions.', 'You have ten seconds to memorise all six pairs and their positions.'] },
      { heading: '2 · MATCH ALL SIX PAIRS', steps: ['The portraits turn face down. Turn over two at a time to find matching faces.', 'Each correct pair stays matched; unmatched portraits turn face down again. Find all six pairs before time expires.'] }
    ],
    win: 'Match all six pairs before the 45-second timer expires.'
  },
  'hexagon': {
    objective: 'Memorise the numbers in a hexagonal layout, then select three positions whose hidden values add to the target.',
    controls: 'Study the 19 numbered hexagons for 30 seconds. When the numbers disappear, tap exactly three positions that add up to the target total, then press LOCK IN ANSWER.',
    sections: [
      { heading: '1 · MEMORISE THE HEXAGON', steps: ['The board contains 19 numbered hexagons. Each number stays in the same position during the memory phase.', 'You have 30 seconds. Memorise both the values and where they sit in the hexagon.', 'You cannot select or mark positions during this phase.'] },
      { heading: '2 · RECALL THE THREE NUMBERS', steps: ['After 30 seconds, all numbers disappear and a target total appears.', 'Tap exactly three hexagons that you remember. Their hidden values must add up to the target.', 'Tap a selected hexagon again to deselect it. You can change your three choices before checking.'] }
    ],
    win: 'Select three positions whose hidden values add up exactly to the target.'
  },
  'prison-break': {
    objective: 'Crack the four-digit prison exit code using exact feedback from five test codes.',
    controls: 'Interpret each clue literally, then enter four different digits in order. The first digit cannot be zero.',
    sections: [
      { heading: '1 · READ THE FEEDBACK', steps: ['“Correct and in the right place” means the digit belongs in that exact position.', '“Correct but in the wrong place” means the digit is in the code, but not in any position where it appears in that guess.', 'Any digit not included in the stated correct count is absent from the code.'] },
      { heading: '2 · COMBINE ALL FIVE CLUES', steps: ['Each line gives exact counts of right-place and wrong-place digits.', 'Do not solve each line in isolation. Every digit must obey all five clues.', 'The code has four different digits and no leading zero. You have six attempts.'] }
    ],
    win: 'Enter the unique four-digit code.'
  },
  'death-room-gauntlet': {
    objective: 'Escape three consecutive trials combining digit logic, modular arithmetic and geometry.',
    controls: 'Enter the answer to the current stage and press SUBMIT. A correct answer unlocks the next stage immediately.',
    sections: [
      { heading: '1 · CODE LOGIC', steps: ['The code has three different digits that add to 16.', 'Reversing the digits makes the new number 198 smaller.', 'The tens digit is one less than the units digit.'] },
      { heading: '2 · REMAINDERS', steps: ['Find the smallest positive number that leaves remainders 1, 2 and 3 when divided by 2, 3 and 4.', 'The number must also be divisible by 5.'] },
      { heading: '3 · CUBE GEOMETRY', steps: ['A cube has six identical square faces.', 'Use total surface area = 6 × side² to find the side length, then calculate side³ for the volume.'] }
    ],
    win: 'Clear all three stages before using all three attempts or running out of time.'
  },
  'nine-mens-morris': {
    objective: 'Outmanoeuvre the rival in Nine Men’s Morris. Form mills to capture pieces, then reduce the rival to two pieces or leave them with no legal move.',
    controls: 'During placement, tap any empty point to place a gold piece. After both sides have placed nine, tap one of your gold pieces, then tap a connected empty point. When you form a mill, tap a highlighted red piece to capture it.',
    sections: [
      { heading: '1 · PLACE NINE PIECES EACH', steps: ['You and the rival alternate placing nine pieces on the 24 points of the board.', 'A mill is any three of your pieces on one connected straight line. Form one to capture a rival piece immediately.', 'A rival piece inside a mill is protected while the rival has any piece outside a mill.'] },
      { heading: '2 · MOVE ALONG THE LINES', steps: ['After all 18 pieces are placed, move one piece per turn along a line to a neighbouring empty point.', 'Tap your gold piece first, then its destination. You cannot move through an occupied point.', 'When you have exactly three pieces left, you may fly to any empty point instead of moving only to a neighbour.', 'The rival may miss chances to block you or form a mill. Use those openings to build your own lines.'] },
      { heading: '3 · WIN THE GAME', steps: ['Every new mill lets you remove one unprotected red piece.', 'Reduce the rival from nine pieces to two, or block every legal rival move, to win.', 'If your own pieces fall to two or you have no legal move, the rival wins.'] }
    ],
    win: 'Capture seven rival pieces or leave the rival with fewer than three pieces or no legal move.',
    mistakes: 'Only connected points are legal destinations until you have exactly three pieces. You cannot capture a protected piece while another rival piece is outside a mill.'
  },
  'halloween-monster': {
    objective: 'Finish with more victory points than all three rivals once every monster has been defeated.',
    controls: 'Pick a weapon, tap the monster (or two monsters for Dual Swords) you want to hit, then press ATTACK. SUGGEST A MOVE shows a sensible choice three times per match.',
    sections: [
      { heading: '1 · WINNING POINTS', steps: ['Everyone starts with 5 points. Nine monsters appear three at a time.', 'Whoever lands the final blow on a monster wins its full HP as points.', 'All four contestants attack each round. The player with the fewest points strikes first.'] },
      { heading: '2 · WEAPONS', steps: ['Dagger: 3 damage and never runs out. Dual Swords: 2 damage to two different monsters.', 'Poison: 1 damage now and 1 at the start of each of the next 2 rounds. Ice: 3 damage and later attacks on that monster this round bounce off.', 'Grenade: 6 damage. Dynamite: 10 damage at the start of next round, before anyone attacks, so it is a sure kill on a monster of 7 to 10 HP.', 'Everything except the Dagger is one use, but killing a monster gives you the weapon it carries back.'] },
      { heading: '3 · THE ALLIANCE ENDS', steps: ['From round 4, whoever leads on points loses 1 point every round.', 'Stay just behind the leader and take the last kills, rather than racing far ahead.'] }
    ],
    win: 'Have strictly more points than every rival when the last monster falls.'
  },
  'cursed-grid': {
    objective: 'Use the safe row and column totals to locate every cursed cell in a number grid.',
    controls: 'Tap the cells you believe are cursed, then press CHECK CURSED CELLS. You have three checks.',
    sections: [
      { heading: '1 · READ THE GRID', steps: ['The grid is different every attempt. Exactly one cell in each row and each column is cursed.', 'The gold numbers are safe totals: the sum of that row or column without its cursed cell.'] },
      { heading: '2 · USE THE SAFE TOTALS', steps: ['Add up a full row and subtract its safe total to find its cursed value; do the same for columns.', 'A cell is only cursed if its value fits both its row and its column. Several cells may match one clue, so combine the clues.'] }
    ],
    win: 'Select every cursed cell correctly.'
  },
  'zombie-virus': {
    objective: 'Calculate the infected population after each round of a spreading outbreak.',
    controls: 'You have 60 seconds to enter the infected total for all five rounds, then press RUN SIMULATION once. If time expires, the simulation runs automatically with any blank answers treated as incorrect.',
    sections: [
      { heading: '1 · SPREAD AND RECOVERY', steps: ['The starting number, the infection rate and the number of recoveries change every attempt. Read the rules shown.', 'Each round: add the new infections, then subtract the recoveries. The numbers stay small, so you can do it on your own.','You get one submission. After RUN SIMULATION, the outbreak plays back all five rounds. Correct totals show a tick; incorrect or missing totals show a cross and fail the trial.'] },
      { heading: '2 · THE QUARANTINE', steps: ['At the end of one particular round a quarantine removes extra infected people. Apply it only in that round. Any incorrect or missing round total fails the trial and costs one life.', 'Every round builds on the previous total, so one slip carries forward.'] }
    ],
    win: 'Submit the correct infected total for every round.'
  },
  'cryptogram': {
    objective: 'Decode a hidden saying that has been scrambled with a letter-swap code.',
    controls: 'Tap a coded letter at the top, then tap the letter you think it stands for. Press CHECK THE CODE when every coded letter has a guess.',
    sections: [
      { heading: '1 · HOW THE CODE WORKS', steps: ['Every letter of the alphabet was replaced by a different letter, and the same swap is used everywhere. No letter stands for itself.', 'Three letters are already decoded for you (shown in green and locked) so you have somewhere to start.', 'Tapping a coded letter highlights every copy of it in the message.'] },
      { heading: '2 · FIND THE PATTERN', steps: ['Look for the coded letter that appears most often — it is probably E, T, A or O.', 'Short words such as A, I, THE, AND and TO are good first guesses, and double letters are often LL, SS, EE or OO.', 'Each letter of the alphabet can be used for only one coded letter, so choosing it again moves it.'] },
      { heading: '3 · CHECK YOUR ANSWER', steps: ['When every coded letter has a guess, press CHECK THE CODE. You are told how many letters are right but not which ones.', 'You can make 3 wrong checks. The third one loses the trial.'] }
    ],
    win: 'Decode the whole saying correctly before the timer runs out and before you use all 3 checks.',
    mistakes: 'A wrong check costs one of your 3 chances. Each hint costs a life and decodes a few letters for you, but never the whole saying.'
  },
  'seven-sentinels': {
    objective: 'Place six sentinels so every row, column and coloured sanctuary contains exactly one, while no two sentinels can attack one another.',
    controls: 'Tap an empty square to place a sentinel. Use MARK EMPTY for pencil marks, then clear a mark before placing there. Three incorrect placements cost one life and generate a fresh board.',
    sections: [
      { heading: '1 · THE SIX SANCTUARIES', steps: ['The 6 × 6 board is divided into six connected coloured sanctuaries. Place exactly one sentinel in every row, every column and every sanctuary.', 'The sanctuaries are different on every attempt, and each generated board has exactly one solution.'] },
      { heading: '2 · THE KNIGHT’S RULE', steps: ['Sentinels move like chess knights: two squares in one direction and one square at a right angle.', 'No two sentinels may be a knight’s move apart. A square is accepted only if the remaining puzzle can still be completed.', 'Use MARK EMPTY as a pencil mark while you work out the safest positions.'] },
      { heading: '3 · WRONG PLACEMENTS', steps: ['You may make two incorrect placements. The third costs one life and gives you a fresh sanctuary map.', 'Complete all six rows to clear the trial before the timer runs out.'] }
    ],
    win: 'Place all six sentinels while satisfying the row, column, sanctuary and knight-move rules.'
  },
  'gauntlet-two': {
    objective: 'Clear three escalating arithmetic and number-theory stages in the second gauntlet.',
    controls: 'Enter each stage answer and press SUBMIT. A correct answer reveals the next stage.',
    sections: [
      { heading: 'THE THREE STAGES', steps: ['Stage 1: calculate 17 × 19.', 'Stage 2: find the smallest positive integer that leaves remainders 2, 3 and 4 when divided by 5, 7 and 9 respectively.', 'Stage 3: calculate 2⁵ + 3³.', 'You have three attempts in total across the gauntlet.'] }
    ],
    win: 'Answer all three stages correctly before the attempt limit or timer expires.'
  },
  'devils-plan-finale': {
    objective: 'Clear five playable trials testing visual memory, spatial counting, dice navigation, sequence recall and mirror-path deduction.',
    controls: 'Play each board using its on-screen controls. Complete the current trial to unlock the next. The attempt allowance is shown above each game.',
    sections: [
      { heading: 'THE FIVE TRIALS', steps: ['Shattered Memories: memorise a 4 × 4 pattern, then rebuild every colour in the correct position.', 'The Devil’s Grid: count every distinct contiguous rectangle whose values add to the target. Single cells and overlapping rectangles count.', 'The Hellbound Die: roll the die to the fiery gate with the skull face uppermost. Avoid blocked squares and plan each roll.', 'Infernal Sigils: memorise the sigil sequence, then enter it in the reverse order shown by the trial.', 'Mirrors of Damnation: turn the mirrors to guide the beam through all three gems and out of the board.'] },
      { heading: 'ATTEMPTS AND LIVES', steps: ['The five trials allow 5, 4, 3, 2 and 1 attempts respectively.', 'A failed attempt uses one attempt from the current trial. When that trial’s attempts run out, you lose one campaign life and the finale restarts from trial 1.', 'The final trial has only one attempt. There are no hints or auto-clear in Level 50.', 'Once you start, you cannot return to the campaign until you clear the finale or the campaign ends. If you have fewer than 5 lives when you start, you are topped up to 5.'] }
    ],
    win: 'Clear all five playable trials to complete The Devil’s Plan — Solo.'
  },
  'the-heist': {
    objective: 'Steal both keycards, disable the security system and escape without being caught three times or running out of moves.',
    controls: 'Tap an adjacent square to move one step. Every move advances all guards along their patrol routes. Tap DISABLE SECURITY when you are standing on the console and have both keycards. Use the campaign restart control if you need to restart. Your first two restarts are free; later restarts require you to accept a one-life cost.',
    sections: [
      { heading: '1 · COLLECT THE KEYCARDS', steps: ['The building layout changes every time you play. Find both blue keycard squares. You must collect both before the security console will work.', 'The keycards stay collected if a guard catches you and sends you back to the entry point.'] },
      { heading: '2 · WATCH THE GUARDS', steps: ['Red squares show guards. Their patrol routes are predictable and advance after every move.', 'Look at the guard positions before moving. A square that is safe now may be occupied after the guards move.', 'If a guard catches you, your alarm count increases and you return to the entry point. Three detections end the heist.'] },
      { heading: '3 · DISABLE SECURITY AND ESCAPE', steps: ['After collecting both keycards, reach the purple security console.', 'Tap DISABLE SECURITY while standing on the console. This unlocks the exit door and also advances the guards, so check their positions first.', 'The exit is walled in. Go through the unlocked door to the gold EXIT before you run out of moves.'] }
    ],
    win: 'Collect both keycards, disable security at the console and reach the exit before the move limit, without triggering three alarms.',
    mistakes: 'You cannot move diagonally or through walls. Guards move after each action, including disabling security. The exit door stays locked until both keycards are collected and security is disabled.'
  },
  'wall-go': {
    objective: 'Cut the board into rooms and own more land than the rival by moving counters and building permanent walls.',
    controls: 'Tap one of your gold counters, tap a highlighted neighbouring square to move there, then tap UP, LEFT, RIGHT or DOWN to build a wall on that side of the square you moved to.',
    sections: [
      { heading: '1 · THE BOARD', steps: ['The board is 7×7. You have two gold counters and the rival has two red counters, already in place.', 'You move first. There is no setup phase.'] },
      { heading: '2 · MOVE ONE SQUARE', steps: ['Move one gold counter exactly ONE square up, down, left or right. No diagonals, no jumping, and you cannot stay still.', 'You cannot move onto a counter or through a wall. Squares you can reach are highlighted.', 'Changed your mind? Use UNDO MOVE before you build the wall.'] },
      { heading: '3 · BUILD A WALL', steps: ['After moving you must build one wall on an open side of the square you just moved to. Green walls are yours, red walls are the rival’s.', 'Walls are permanent, block both players, and cannot go on the outer edge or on an existing wall.'] },
      { heading: '4 · SCORING LAND', steps: ['Walls split the board into separate rooms. A room scores for you only if it holds at least one of your counters and none of the rival’s, and it scores one point per square.', 'Until the walls separate the two sides, nothing is scored. Green tint shows your land, red tint the rival’s, grey is still shared.', 'The match ends when no room contains both sides (or neither side can move). The bigger total wins. A tie goes to whoever has the largest single room; if that ties too, it is a draw.'] }
    ],
    win: 'Finish with more land than the rival, using the largest single room as the tie-break.',
    mistakes: 'You must move before building a wall, and the wall must touch the square you moved to. You cannot move through counters or walls, and a draw does not clear the trial.'
  },
};
