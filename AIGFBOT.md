# AIGF\_BOT

Reference Bot [@GirlfriendsAIBot](https://github.com/GirlfriendsAIBot)

Colours meaning <br>this colour \- Commands

this colour \- menu options

this colour \- Messages to display

this colour \- Buttons

## while registering first time

1.   the user must be shown the Terms and Conditions and asked to accept them before proceeding\.
2. Ask for the user’s gender\.
3. Ask user to set nickname\.

## Admin can

1. The admin should be able to add new scenario\.
2. Admin can choose which characters are available for free users and which require a premium subscription\.
3. The admin should be able to change a character’s access level at any time\. A character can be switched from Free to Premium, or from Premium to Free, through the admin dashboard\.

## Group commands

1. Need UTM parameters
    1. &#x2F;genlink \- generate link for utm
        1. it should ask for **platform** and once I give platform , next it should ask **information** after that , it will generate unique link, which will be shared to the influencer so I can track the users details who are joining using that link
    2. &#x2F;exportstats \- to export utm reports reports with columns with **link, userID, username, platform, info**
2. Need to export user details with specific columns with **username , telegram id , date of joining, premium , premium expiration , premium duration, referral count , inactive users**
    1. &#x2F;exportusers \- to export all reports
3. need to export payments details with columns with **telegramID, username,time of purchasing, transaction id, promocode, amount, type of payment, is refunded**
    1. &#x2F;exportpayments  \- to export payments reports
4. Need to send Message to all users , only to premium users, only to non\-premium users and particulary to users
    1. &#x2F;send \- send message to all users
    2. &#x2F;sendpin \- send messge to all users and pin it
    3. &#x2F;sendp → Sends a message only to Premium users\.
    4. &#x2F;sendnp → Sends a message only to non\-Premium users\.
    5. &#x2F;sendmu telegramid1,telegramid2,… → Sends a message to specific users by their Telegram IDs\.
5. command to see active users for last 10 mins
    1. &#x2F;activeusers \- to know the active users of last 10 mins
6. create promo codes for premium
    1. &#x2F;createpromo promoword percentage noofdays \- promocode creation for premium users
    2. &#x2F;cancelpromo promoword  \- cancel the promocode before expiry
7. Create promo link \- **t\.me&#x2F;GirlfriendsAIBot?start=promo\-rr19**
- 🎁 Free messages\!<br>• Bonus: 19 messages<br>• Activations: 222<br>t\.me&#x2F;GirlfriendsAIBot?start=promo\-rr19
9. assignmessage and unassignmessages
    1.  &#x2F;assignmessage telegramId no\.of\.messages
    2. &#x2F;unassignmessage telegramId
10. assignpremium and unassign premium to users
    1.  &#x2F;assignpremium telegramId no\.of\.days
    2. &#x2F;unassignpremium telegramId
11. refund command  \- &#x2F;refund telegram\_id transaction\_id
12. need to ban users
    1. &#x2F;ban id1 id2 id3 \- to ban single user and multiple users

## Bot Features

1. for each character there is feature called &quot;PHOTO DIFFICULTY&quot; , based on it the photos will be shown to user

[https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345784692&cot=14](https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345784692&cot=14)

[https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345870181&cot=14](https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345870181&cot=14)

[https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345870407&cot=14](https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345870407&cot=14)

1. Users get 20 free messages when they register for the first time\. After the limit is over, it should show the following message:

[https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345784231&cot=14](https://miro.com/app/board/uXjVIBxBS34=/?moveToWidget=3458764648345784231&cot=14)

1. Need to send a message to all users\. Users who have blocked the bot will not receive the message\. Those users should be marked as inactive and excluded from future broadcasts\.
2. 30messages&#x2F;sec

## Premium Features

1. users get 200 messages per week , when they purchase premium plans , so when they purchase 1 month then each week 200 messages will be given once it is over, they have to wait till next week to get the next 200 messages
2. If a user with an active premium subscription uses the &#x2F;premium command, the bot should detect their premium status and display a confirmation message instead of showing the purchase options\.<br>⏳ **Your Premium Plan subscription will expire on:** 04&#x2F;09&#x2F;2025, 17:48 UTC<br> 💰 Buy your next **Premium** at **15% discount**\!<br> 👉 To check discounted plans, click `&#x2F;premium` or tap the 💎 **Premium** button at the bottom\!
3. If a user is **Premium** and purchases another Premium plan **before their current plan ends**, they will automatically see the **price with a 15% discount** applied\.

  **1 day before expiry**, the bot will send an automatic message:<br>  ⏳ **Your premium is about to expire in 1 day\!** Renew now and get **15% off\! 💰<br>**  🔄 **Renew your plan now using** `&#x2F;premium`  **or 💎 Premium button at the bottom\!**

 **Right after expiry**, the bot will send another message:<br>  ❌ **Your premium plan has ended\!** Renew within 1 day to get **15% off\! 🔥**<br>  🔄 **Renew your plan now using** `&#x2F;premium` **or 💎 Premium button at the bottom\!<br>****2hrs Before the offer expires**, the bot will send another message:

1.   **Final Call:**<br>  ❌ **Your Premium just expired\!** Renew within the next **2 hours** to keep your benefits — and   grab an exclusive **15% OFF** before it’s gone forever\! 🔥<br>  🔄 **Renew your plan now using** `&#x2F;premium` **or 💎 Premium button at the bottom\!**<br>After 1Day of current plan expired , plans should go to normal prices\.

## Extra Messages Features

1. messages can be purchesd and can be used whenever they want , no expiry

## Menu options

1. &#x2F;profile \- it should show profile message
2. &#x2F;premium \- it should open shop page
3. &#x2F;buymessages \- it should send messages buying message
4. &#x2F;paysupport \- when clicking this option it should send below message
    1. For any queries or issues, please contact [<br>](https://tikible.com/support)link
5. &#x2F;about
    1. i will give message for this
6. &#x2F;refer \- it should show referral message

## Buttons at bottom

1. chat🩷\- it should open Free or premium resources message
2. shop🛒\- it should open shop message
3. when user is in chat <br>Stop the chat
