# utils.py
import random
from django.core.mail import send_mail
from django.contrib.auth.hashers import make_password
from django.core.mail import EmailMessage
from django.conf import settings

def generate_otp():
    return str(random.randint(1000, 9999))

def hash_otp(otp):
    return make_password(otp)

def send_otp_email(email, otp):
    send_mail(
        subject="Password Reset OTP",
        message=f"Your OTP is {otp}. Valid for 5 minutes.",
        from_email="noreply@tender360.com",
        recipient_list=[email],
        fail_silently=False,
    )


# def send_otp_email(to_email, otp):
#     """
#     Sends a plain-text OTP email via Zoho SMTP.
#     """
#     subject = "Password Reset OTP"
#     body = f"Your OTP is {otp}. Valid for 5 minutes."
    

#     email = EmailMessage(
#         subject=subject,
#         body=body,
#         from_email=settings.DEFAULT_FROM_EMAIL,
#         to=[to_email],
#     )
#     email.send(fail_silently=False)

from django.core.mail import EmailMessage
from django.conf import settings

def send_otp_email(to_email, otp):
    """
    Sends OTP email via Zoho SMTP with 'From Software Team' at the bottom.
    Supports HTML formatting.
    """
    subject = "Password Reset OTP"

    # HTML email content
    html_content = f"""
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
        <p>Your OTP is <strong>{otp}</strong>. It is valid for 5 minutes.</p>
        <hr style="border: 0; border-top: 1px solid #ccc;" />
        <p>From Software Team</p>
      </body>
    </html>
    """

    email = EmailMessage(
        subject=subject,
        body=html_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[to_email],
    )

    # Set content subtype to HTML
    email.content_subtype = "html"

    email.send(fail_silently=False)
