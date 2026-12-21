import pytest

from school.payments.fees import _academic_semester_breakdown


def test_academic_payments_are_allocated_across_semesters_in_order():
    breakdown = _academic_semester_breakdown(400, 230)

    assert breakdown["first"] == {
        "payable": 200,
        "paid": 200,
        "remaining": 0,
    }
    assert breakdown["second"] == {
        "payable": 200,
        "paid": 30,
        "remaining": 170,
    }


def test_academic_semester_breakdown_handles_odd_fees_and_refunds():
    odd_fee = _academic_semester_breakdown(401, 200.5)
    assert odd_fee["first"]["payable"] == pytest.approx(200.5)
    assert odd_fee["second"]["payable"] == pytest.approx(200.5)
    assert odd_fee["first"]["paid"] == pytest.approx(200.5)
    assert odd_fee["second"]["paid"] == 0

    refunded = _academic_semester_breakdown(400, -10)
    assert refunded["first"]["paid"] == 0
    assert refunded["second"]["paid"] == 0
