# Gary Xia · Campus Lab

[Open my portfolio](https://xjw041102-dev.github.io/) · [LinkedIn](https://www.linkedin.com/in/jiawei-xia-498645450/)

I study economics at Zhejiang Gongshang University. I built three bilingual experiments for students to test a decision with a partner.

| Try it | Change one thing | Check the boundary |
| --- | --- | --- |
| [Book a venue](https://xjw041102-dev.github.io/lab.html#1) | Feed five volunteers | 53 paid tickets lose ¥4. 54 earn ¥8. |
| [Test a discount](https://xjw041102-dev.github.io/lab.html#2) | Reduce the price by ¥5 | 25 orders fall short. 26 cover the original contribution. |
| [Catch a time bug](https://xjw041102-dev.github.io/lab.html#3) | Delay the lecture by 30 minutes | The shared 15 minutes count once. |

All calculations run locally. You can copy a prompt into Grok or solve it by hand. No sign-in is required for the exercises.

To run offline, download this repository and open index.html.

## [Run a 12-minute workshop](https://xjw041102-dev.github.io/host.html#1/en) · [中文主持页](https://xjw041102-dev.github.io/host.html#1/zh)

Project the host page and ask students to vote by show of hands. The QR code opens the matching challenge on their phones. Tally by hand, ask Grok for a prediction, show the calculation and change one assumption. The host can print a worksheet or download the vote totals as a CSV. The poll has no server and collects no names.

## Run a two-person round

Move the seat slider on the homepage and take the scenario into the lab. Use **Copy challenge link** to send the same numbers and language to a partner. The URL excludes answers. Compare predictions on one device or solve independently and check together. Use **Try a twist** to test the next edge case.

## Three tests from my software

- [Can a robot interrupt itself?](https://xjw041102-dev.github.io/#robot) Switch from 24 to 25 cm, then change whether the chat is waiting or already running. [Download the simulated results](robot-queue.csv) for 109 distances and both chat states.
- [Which day gets 2 AM?](https://xjw041102-dev.github.io/#replay) Predict where a club poster due at 02:00 lands. Compare the two lists after Grok Bot reloads the planner, then move the deadline by one minute using the [v0.3.1 parser](https://github.com/xjw041102-dev/comprehensive-plan/blob/149ddde9c692e615d52e6709c53581805c8478fe/site/quick-task.js#L74-L83). [Watch the recording](campus-night.mp4)
- [Why does 15:00 appear twice?](https://xjw041102-dev.github.io/#budget-test) Grok Bot entered three sample tasks in Comprehensive Plan v0.3.1 and reloaded the page. The deadlines were correct, but the titles repeated the time when the date came first. [Original recording](grok-planner.mp4) · [Independent two-input replay](planner-replay.mp4)

After a lab, open **Feedback** and select one point that was hard to follow. You can copy the draft and send it to the host yourself. Permission to quote it anonymously is optional.
