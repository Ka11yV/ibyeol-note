"""
샘플 리포트용 '지어낸' 카카오톡 대화 (PC .csv 형식). 실제 사람의 대화가 아니다.
두 사람: 도윤(나, 갈등이 커지면 대화를 미루는 쪽) · 서아(상대, 확인과 안심을 구하는 쪽).
흐름: 6월 다정함 → 7~8월 답장 간격이 벌어지고 확인 요청이 늘어남 → 9월 다툼이 잦아지고 '잠깐 떨어져 있자'로 헤어짐.
위험 표현(자해·폭력·차단·연락 금지 요청)은 넣지 않는다 (샘플은 재회 모드에서 첫 메시지 초안까지 나오도록).
사용법: python3 generate.py > sample-chat.csv   (난수 시드 고정 → 같은 파일)
"""
import csv, random, sys
from datetime import datetime, timedelta

random.seed(20260615)
ME, YOU = "도윤", "서아"
rows = []

def add(t, who, text):
    rows.append((t, who, text))

def day_chat(day, phase):
    """하루치 일상 대화. phase 0=다정, 1=엇갈림, 2=갈등"""
    t = day.replace(hour=random.randint(7, 9), minute=random.randint(0, 59), second=random.randint(0, 59))
    gap = lambda lo, hi: timedelta(seconds=random.randint(lo, hi))
    reply_me = {0: (20, 300), 1: (900, 7200), 2: (1800, 14400)}[phase]
    reply_you = {0: (20, 240), 1: (20, 300), 2: (20, 400)}[phase]

    # 아침 인사: 상대가 먼저 거는 날이 점점 많아진다
    first = ME if random.random() < {0: 0.5, 1: 0.3, 2: 0.2}[phase] else YOU
    if first == ME:
        add(t, ME, random.choice(["좋은 아침", "일어났어?", "굿모닝 ☀️", "잘 잤어?"]))
        t += gap(*reply_you); add(t, YOU, random.choice(["응 방금 일어났어", "굿모닝 ㅎㅎ", "잘 잤어 너는?", "아직 졸려 ㅠㅠ"]))
    else:
        add(t, YOU, random.choice(["좋은 아침!", "일어났어?", "오늘 날씨 좋다", "출근했어?"]))
        if phase >= 1 and random.random() < 0.55:
            t += gap(600, 2400); add(t, YOU, random.choice(["바쁜가 보네", "출근 잘 했어?", "?", "아침은 먹었어?"]))
        t += gap(*reply_me); add(t, ME, random.choice(["응", "어 일어났어", "출근했어", "응 잘 잤어"] if phase else ["좋은 아침 ㅎㅎ", "응 잘 잤어? 보고 싶다", "일어났지 너는?"]))

    # 점심
    t = day.replace(hour=12, minute=random.randint(0, 50), second=random.randint(0, 59))
    add(t, YOU, random.choice(["점심 뭐 먹어?", "나 오늘 김치찌개 ㅋㅋ", "밥 먹었어?", "오늘 점심 맛없었어 ㅠ"]))
    t += gap(*reply_me)
    if phase == 0:
        add(t, ME, random.choice(["나 돈까스 ㅋㅋ 너는?", "아직 ㅠ 회의 끝나고 먹을 듯", "맛있겠다 나도 먹고 싶다"]))
        t += gap(*reply_you); add(t, YOU, random.choice(["ㅋㅋㅋ 맛있게 먹어", "다음에 같이 가자", "부럽다 ㅎㅎ"]))
    else:
        add(t, ME, random.choice(["먹었어", "응", "아직", "대충 먹음"]))
        if random.random() < 0.4:
            t += gap(*reply_you); add(t, YOU, random.choice(["응… 맛있게 먹어", "오늘도 바빠?", "말이 짧네 ㅎㅎ"]))

    # 저녁
    t = day.replace(hour=random.randint(19, 22), minute=random.randint(0, 59), second=random.randint(0, 59))
    if phase == 0:
        add(t, YOU, random.choice(["퇴근했어?", "오늘 하루 어땠어?", "보고 싶어", "통화할래?"]))
        t += gap(*reply_me); add(t, ME, random.choice(["방금 퇴근 ㅎㅎ 너 목소리 듣고 싶었어", "피곤했는데 너 생각하니까 괜찮아", "나도 보고 싶어 주말에 보자", "응 30분 뒤에 전화할게"]))
        t += gap(*reply_you); add(t, YOU, random.choice(["좋아 ㅎㅎ", "사랑해", "주말 기대된다", "기다릴게 ㅎㅎ"]))
        if random.random() < 0.6:
            t += gap(*reply_me); add(t, ME, random.choice(["나도 사랑해", "ㅎㅎ 이따 봐", "잘 자 내일 연락할게"]))
    else:
        add(t, YOU, random.choice(["퇴근했어?", "오늘 연락 거의 없었네", "통화 가능해?", "오늘 하루 어땠어?"]))
        if random.random() < (0.5 if phase == 1 else 0.7):
            t += gap(900, 3000); add(t, YOU, random.choice(["바빠?", "답장 좀 해줘", "나만 기다리는 것 같아", "오늘도 늦게 끝나?"]))
        t += gap(*reply_me); add(t, ME, random.choice(["미안 오늘 정신없었어", "피곤해서 그냥 쉬고 싶어", "응 이제 끝났어", "내일 얘기하자"]))
        if random.random() < 0.5:
            t += gap(*reply_you); add(t, YOU, random.choice(["알겠어 쉬어", "응… 잘 자", "그래 내일 얘기해", "요즘 많이 지쳐 보여"]))

# 6/1 ~ 9/20
start = datetime(2026, 6, 1)
for i in range(112):
    d = start + timedelta(days=i)
    phase = 0 if d.month == 6 else 1 if d.month in (7, 8) else 2
    if phase == 2 and d.day > 20:
        break
    if random.random() < 0.08:   # 연락 안 한 날
        continue
    day_chat(d, phase)

# 갈등 장면들
def scene(dt, lines):
    t = dt
    for who, text, sec in lines:
        t += timedelta(seconds=sec)
        add(t, who, text)

scene(datetime(2026, 7, 12, 23, 10, 5), [
    (YOU, "오늘 친구들이랑 있는 거 알았는데 연락 한 번도 없었네", 0),
    (YOU, "서운하다 진짜", 40),
    (YOU, "나만 연락하는 것 같아", 30),
    (ME, "미안 정신없었어", 3400),
    (ME, "근데 놀 때 계속 폰 보기는 좀 그렇잖아", 25),
    (YOU, "계속 보라는 게 아니라 한 번만 연락 줬으면 했던 거야", 50),
    (YOU, "나 중요하지 않은 것 같아서", 20),
    (ME, "그런 거 아닌 거 알잖아", 600),
    (ME, "피곤하다 내일 얘기하자", 15),
    (YOU, "또 내일이야?", 30),
])
scene(datetime(2026, 8, 3, 21, 40, 12), [
    (YOU, "우리 요즘 대화가 너무 줄었어", 0),
    (YOU, "예전에는 먼저 연락도 많이 했잖아", 35),
    (ME, "일이 많아서 그래", 2100),
    (YOU, "알아 근데 나는 확인받고 싶을 때가 있어", 40),
    (YOU, "나 아직 좋아해?", 20),
    (ME, "좋아하지 당연히", 900),
    (ME, "근데 이런 거 자꾸 물어보면 좀 지쳐", 20),
    (YOU, "미안… 불안해서 그래", 60),
    (ME, "알겠어 주말에 보자", 1200),
    (YOU, "응 주말에 맛있는 거 먹자 ㅎㅎ", 30),
])
scene(datetime(2026, 8, 24, 22, 15, 40), [
    (YOU, "주말에 약속 갑자기 취소한 거 아직 좀 서운해", 0),
    (ME, "미안하다고 했잖아", 1500),
    (YOU, "사과 받고 싶은 게 아니라 왜 그랬는지 얘기하고 싶어", 45),
    (ME, "그냥 혼자 있고 싶었어", 1800),
    (YOU, "그럼 그렇게 말해주면 되잖아", 30),
    (YOU, "말 안 하고 피하니까 내가 더 불안해지는 거야", 25),
    (ME, "알겠어 다음엔 말할게", 700),
    (YOU, "고마워 ㅎㅎ 나도 너무 몰아붙이지 않을게", 40),
])
scene(datetime(2026, 9, 7, 23, 30, 0), [
    (YOU, "오늘 하루 종일 연락 없었네", 0),
    (YOU, "나만 기다리는 것 같아", 600),
    (YOU, "읽고 왜 답이 없어", 900),
    (ME, "일이 많았어 미안", 4200),
    (ME, "나중에 얘기하자", 20),
    (YOU, "맨날 나중에야", 25),
    (YOU, "나도 힘들어", 30),
])
scene(datetime(2026, 9, 15, 22, 5, 10), [
    (YOU, "우리 얘기 좀 해", 0),
    (YOU, "요즘 너무 멀어진 것 같아", 30),
    (ME, "나도 생각 많이 했어", 2700),
    (ME, "솔직히 요즘 많이 지쳐", 25),
    (ME, "우리 잠깐 떨어져 있는 게 좋을 것 같아", 40),
    (YOU, "헤어지자는 거야?", 20),
    (ME, "모르겠어 지금은 그냥 좀 쉬고 싶어", 900),
    (YOU, "나는 노력하고 싶었는데", 60),
    (YOU, "내가 너무 많이 바랐던 거야?", 30),
    (ME, "너 잘못 아니야 내가 여유가 없어서 그래", 1200),
    (YOU, "알겠어", 300),
    (YOU, "그동안 고마웠어 잘 지내", 40),
    (ME, "너도 잘 지내 미안해", 1500),
])
scene(datetime(2026, 9, 20, 0, 40, 0), [
    (YOU, "그냥 생각나서", 0),
    (YOU, "밥은 잘 챙겨 먹어", 20),
    (ME, "응 너도", 7200),
])

rows.sort(key=lambda r: r[0])
w = csv.writer(sys.stdout, lineterminator="\n")
sys.stdout.write("﻿")
w.writerow(["Date", "User", "Message"])
for t, who, text in rows:
    w.writerow([t.strftime("%Y-%m-%d %H:%M:%S"), who, text])
