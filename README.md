# Gary Xia · Campus Lab

[Open my portfolio](https://xjw041102-dev.github.io/) · [LinkedIn](https://www.linkedin.com/in/jiawei-xia-498645450/)

I study economics at Zhejiang Gongshang University. I built three bilingual experiments where students can make a prediction, challenge Grok and check the numbers with a partner.

[See my proposed workshops in Hangzhou](https://xjw041102-dev.github.io/#campus) · [Watch Grok Bot test my planner](https://xjw041102-dev.github.io/#retest)

| Try it | Change one thing | Check the boundary |
| --- | --- | --- |
| [Book a venue](https://xjw041102-dev.github.io/lab.html#1) | Feed five volunteers | 53 paid tickets lose ¥4. 54 earn ¥8. |
| [Test a discount](https://xjw041102-dev.github.io/lab.html#2) | Reduce the price by ¥5 | 25 orders fall short. 26 cover the original contribution. |
| [Catch a time bug](https://xjw041102-dev.github.io/lab.html#3) | Delay the lecture by 30 minutes | The shared 15 minutes count once. |

All calculations run locally. You can copy a prompt into Grok or solve it by hand. No sign-in is required for the exercises.

To run offline, download this repository and open index.html.

## [Run a 12-minute workshop](https://xjw041102-dev.github.io/host.html#1/en) · [中文主持页](https://xjw041102-dev.github.io/host.html#1/zh)

Project the host page and ask students to vote by show of hands. The QR code opens the matching challenge on their phones. Tally by hand, ask Grok for a prediction, show the calculation and change one assumption. The host can print a worksheet or download the vote totals as a CSV. The poll has no server and collects no names.

## [Take the calculator home](https://xjw041102-dev.github.io/ticket.html) · [中文社团预算](https://xjw041102-dev.github.io/ticket.html#zh)

Set a room fee, ticket price, meal cost and seat limit. A budget that works at 54 paid tickets needs at least 59 seats if five volunteers join. Try 58 seats and check what happens. **Save offline copy** keeps your numbers in a single HTML file you can open again.

## Run a two-person round

Move the seat slider on the homepage and take the scenario into the lab. Use **Copy challenge link** to send the same numbers and language to a partner. The URL excludes answers. Compare predictions on one device or solve independently and check together. Use **Try a twist** to test the next edge case.

## Three tests from my software

I asked Grok Bot to run the same three tasks twice on [Comprehensive Plan v0.3.1](https://github.com/xjw041102-dev/comprehensive-plan/tree/149ddde9c692e615d52e6709c53581805c8478fe). Switch recordings to compare the same step. After answering, select **Before save**, **Saved** or **Reloaded**. My display prototype replaces relative words like “tomorrow” with a calendar date while keeping the original deadline.

- [Can a robot interrupt itself?](https://xjw041102-dev.github.io/#robot) Switch from 24 to 25 cm, then change whether the chat is waiting or already running. [Download the simulated results](robot-queue.csv) for 109 distances and both chat states.
- [Which day gets 2 AM?](https://xjw041102-dev.github.io/#replay) Predict where a club poster due at 02:00 lands. Compare the two lists after Grok Bot reloads the planner, then move the deadline by one minute using the [v0.3.1 parser](https://github.com/xjw041102-dev/comprehensive-plan/blob/149ddde9c692e615d52e6709c53581805c8478fe/site/quick-task.js#L74-L83). [First recording](campus-night.mp4) · [Repeat the test](https://xjw041102-dev.github.io/#retest) · [复测中文版](https://xjw041102-dev.github.io/#retest-zh)
- [Why does 15:00 appear twice?](https://xjw041102-dev.github.io/#budget-test) Grok Bot entered three sample tasks in Comprehensive Plan v0.3.1 and reloaded the page. The deadlines were correct, but the titles repeated the time when the date came first. [Original recording](grok-planner.mp4) · [Independent two-input replay](planner-replay.mp4)

After a lab, open **Feedback** and select one point that was hard to follow. You can copy the draft and send it to the host yourself. Permission to quote it anonymously is optional.
