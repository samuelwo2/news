from telegram import Update
from telegram.ext import ApplicationBuilder, CommandHandler, ContextTypes
import requests 
from bs4 import BeautifulSoup

def getnew ():
    title = []
    r = requests.get('https://bongdaplus.vn/tag/LITE.epi')
    soup = BeautifulSoup(r.text, 'html.parser')
    mydiv = soup.find_all('li', {'class': 'news'})

    for new in mydiv:
        link = 'https://bongdaplus.vn/'+new.a.get('href')
        title.append(link)
        print(new.a.get('href'))
    return title

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text(f"xin chào {update.effective_user.first_name}!")
async def news(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    title = getnew()
    for i in title [:14]:
        await update.message.reply_text(f"tin mới: {i}")


app = ApplicationBuilder().token("8623633426:AAGk3NVjTizZMo-zxlkT0niuaDtuELJ2lO4").build()

app.add_handler(CommandHandler("start", start))

app.add_handler(CommandHandler("News", news))

app.run_polling()