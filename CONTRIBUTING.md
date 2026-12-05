# Contributing to AgriGenji AI

1. Keep prototype disclaimers clear—never claim an ML model is running unless a trained, validated model is integrated.
2. Ensure all interactive controls support keyboard navigation (`:focus-visible`) and ARIA labels.
3. Run the verification suite before submitting changes:

```bash
python -B tests/test_agrigenji.py -v
```
