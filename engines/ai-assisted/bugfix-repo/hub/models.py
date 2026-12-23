from django.db import models


class Account(models.Model):
    email = models.EmailField(unique=True)
    balance_cents = models.IntegerField(default=0)

    def __str__(self):
        return self.email


class Parcel(models.Model):
    STATUS_CHOICES = [("created", "created"), ("shipped", "shipped"), ("delivered", "delivered")]

    owner = models.ForeignKey(Account, on_delete=models.CASCADE, related_name="parcels")
    title = models.CharField(max_length=120)
    weight_grams = models.IntegerField()
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="created")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class ResetCode(models.Model):
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name="reset_codes")
    code = models.CharField(max_length=6)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)
