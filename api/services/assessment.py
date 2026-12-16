from schemas import AssessRequest

NORMAL_SCORE = {"ya": 2, "ragu": 1, "tidak": 0}
REVERSE_SCORE = {"tidak": 2, "ragu": 1, "ya": 0}

def evaluate_hunger(data: AssessRequest) -> dict:
    score = (
        NORMAL_SCORE[data.q1_sudden]
        + REVERSE_SCORE[data.q2_physical_sign]
        + NORMAL_SCORE[data.q3_specific_food]
        + NORMAL_SCORE[data.q4_stress_trigger]
        + NORMAL_SCORE[data.q5_recently_ate]
    )

    if score <= 3:
        category = "physical"
        title = "Lapar Fisik"
        recommendation = (
            "Tubuhmu memang sedang butuh energi. Makanlah dengan prinsip Mindful Eating: "
            "kunyah perlahan, rasakan teksturnya, dan hindari distraksi layar."
        )
        next_action = "mindful_eating"
    elif score <= 6:
        category = "mixed"
        title = "Lapar Campuran / Transisi"
        recommendation = (
            "Sinyalnya masih bercampur antara fisik dan emosi. Coba minum segelas air putih "
            "dan tunggu 3 menit untuk mengecek apakah rasa laparnya masih ada."
        )
        next_action = "timer_3min"
    else:
        category = "emotional"
        title = "Lapar Emosional (Stress Eating)"
        recommendation = (
            "Dorongan makan ini kuat dipengaruhi oleh emosi atau stres. Yuk jeda sejenak "
            "dengan AI Cognitive Reframing dan Timer Jeda 5 Menit sebelum memutuskan makan."
        )
        next_action = "reframe_and_timer"

    return {
        "score": score,
        "category": category,
        "title": title,
        "recommendation": recommendation,
        "next_action": next_action,
    }