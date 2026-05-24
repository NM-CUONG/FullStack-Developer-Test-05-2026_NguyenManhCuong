import {useMemo, useState} from 'react';
import {
  AppProvider,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  InlineGrid,
  InlineStack,
  Select,
  Text,
  TextField,
} from '@shopify/polaris';
import enTranslations from '@shopify/polaris/locales/en.json';
import {
  ArrowLeftIcon,
  DeleteIcon,
  PlusCircleIcon,
  SaveIcon,
} from '@shopify/polaris-icons';
import {Controller, useFieldArray, useForm} from 'react-hook-form';
import './App.css';

const DISCOUNT_TYPES = [
  {label: 'None', value: 'none'},
  {label: '% discount', value: 'percentage'},
  {label: 'Discount / each', value: 'fixed'},
];

const DEFAULT_VALUES = {
  campaign: 'Volume discount #2',
  title: 'Buy more and save',
  description: 'Apply for all products in store',
  options: [
    {
      title: 'Single',
      subtitle: 'Standard price',
      label: '',
      quantity: '1',
      discountType: 'none',
      amount: '',
    },
    {
      title: 'Duo',
      subtitle: 'Save 10%',
      label: 'Popular',
      quantity: '2',
      discountType: 'percentage',
      amount: '10',
    },
  ],
};

const isNumber = (value) => {
  if (value === undefined || value === null || `${value}`.trim() === '') {
    return false;
  }

  return Number.isFinite(Number(value));
};

const requiredMessage = (label) => `${label} is required`;
const numberMessage = (label) => `${label} must be a number`;

const fakeSaveVolumeDiscount = (payload) =>
  new Promise((resolve) => {
    window.setTimeout(() => {
      console.info('Fake API: volume discount saved', payload);
      resolve({ok: true});
    }, 650);
  });

function App() {
  const [ruleError, setRuleError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: {isSubmitting, errors},
  } = useForm({
    defaultValues: DEFAULT_VALUES,
    mode: 'onSubmit',
  });

  const {fields, append, remove} = useFieldArray({
    control,
    name: 'options',
  });

  const formValues = watch();
  const previewOptions = formValues.options || [];

  const optionsError = useMemo(() => {
    if (ruleError) {
      return ruleError;
    }

    return errors.options?.root?.message || '';
  }, [errors.options?.root?.message, ruleError]);

  const addOption = () => {
    const currentOptions = formValues.options || [];
    const previousQuantity =
      Number(currentOptions[currentOptions.length - 1]?.quantity) || 0;

    append({
      title: '',
      subtitle: '',
      label: '',
      quantity: `${previousQuantity + 1}`,
      discountType: 'none',
      amount: '',
    });
    setRuleError('');
    setSaveMessage('');
  };

  const submitForm = async (values) => {
    setSaveMessage('');

    if (!values.options || values.options.length < 1) {
      setRuleError('At least one option is required');
      return;
    }

    setRuleError('');
    await fakeSaveVolumeDiscount(values);
    setSaveMessage('Volume discount saved successfully.');
  };

  return (
    <AppProvider i18n={enTranslations}>
      <div className="discount-page">
        <main className="discount-shell" aria-label="Create volume discount">
          <InlineStack align="space-between" blockAlign="center" gap="300">
            <InlineStack blockAlign="center" gap="200">
              <Button icon={ArrowLeftIcon} accessibilityLabel="Back" />
              <Text as="h1" variant="headingLg">
                Create volume discount
              </Text>
            </InlineStack>

            <Button
              variant="primary"
              icon={SaveIcon}
              loading={isSubmitting}
              onClick={handleSubmit(submitForm)}
            >
              Save
            </Button>
          </InlineStack>

          <form id="volume-discount-form" onSubmit={handleSubmit(submitForm)}>
            <div className="discount-layout">
              <BlockStack gap="400">
                <Card>
                  <BlockStack gap="300">
                    <Text as="h2" variant="headingMd">
                      General
                    </Text>

                    <Controller
                      name="campaign"
                      control={control}
                      rules={{required: requiredMessage('Campaign')}}
                      render={({field, fieldState}) => (
                        <TextField
                          label="Campaign"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          error={fieldState.error?.message}
                          autoComplete="off"
                        />
                      )}
                    />

                    <Controller
                      name="title"
                      control={control}
                      rules={{required: requiredMessage('Title')}}
                      render={({field, fieldState}) => (
                        <TextField
                          label="Title"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          error={fieldState.error?.message}
                          autoComplete="off"
                        />
                      )}
                    />

                    <Controller
                      name="description"
                      control={control}
                      render={({field}) => (
                        <TextField
                          label="Description"
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          autoComplete="off"
                        />
                      )}
                    />
                  </BlockStack>
                </Card>

                <Card padding="0">
                  <BlockStack gap="0">
                    <Box padding="400">
                      <InlineStack align="space-between" blockAlign="center">
                        <Text as="h2" variant="headingMd">
                          Volume discount rule
                        </Text>
                        {optionsError ? (
                          <Text as="p" tone="critical" variant="bodySm">
                            {optionsError}
                          </Text>
                        ) : null}
                      </InlineStack>
                    </Box>

                    <Divider />

                    {fields.length === 0 ? (
                      <div className="empty-rule">
                        <Text as="p" tone="subdued">
                          No options yet.
                        </Text>
                      </div>
                    ) : null}

                    {fields.map((field, index) => {
                      const discountType =
                        formValues.options?.[index]?.discountType || 'none';
                      const amountSuffix =
                        discountType === 'percentage' ? '%' : '$';

                      return (
                        <div className="option-block" key={field.id}>
                          <div className="option-label">OPTION {index + 1}</div>

                          <InlineStack align="end">
                            <Button
                              icon={DeleteIcon}
                              variant="tertiary"
                              tone="critical"
                              accessibilityLabel={`Delete option ${index + 1}`}
                              onClick={() => {
                                remove(index);
                                setSaveMessage('');
                              }}
                            />
                          </InlineStack>

                          <InlineGrid columns={{xs: 1, sm: 2, md: 3}} gap="400">
                            <Controller
                              name={`options.${index}.title`}
                              control={control}
                              rules={{required: requiredMessage('Option title')}}
                              render={({field: titleField, fieldState}) => (
                                <TextField
                                  label="Title"
                                  value={titleField.value}
                                  onChange={titleField.onChange}
                                  onBlur={titleField.onBlur}
                                  error={fieldState.error?.message}
                                  autoComplete="off"
                                />
                              )}
                            />

                            <Controller
                              name={`options.${index}.subtitle`}
                              control={control}
                              render={({field: subtitleField}) => (
                                <TextField
                                  label="Subtitle"
                                  value={subtitleField.value}
                                  onChange={subtitleField.onChange}
                                  onBlur={subtitleField.onBlur}
                                  autoComplete="off"
                                />
                              )}
                            />

                            <Controller
                              name={`options.${index}.label`}
                              control={control}
                              render={({field: labelField}) => (
                                <TextField
                                  label="Label (optional)"
                                  value={labelField.value}
                                  onChange={labelField.onChange}
                                  onBlur={labelField.onBlur}
                                  autoComplete="off"
                                />
                              )}
                            />

                            <Controller
                              name={`options.${index}.quantity`}
                              control={control}
                              rules={{
                                required: requiredMessage('Quantity'),
                                validate: (value) =>
                                  isNumber(value) || numberMessage('Quantity'),
                              }}
                              render={({field: quantityField, fieldState}) => (
                                <TextField
                                  label="Quantity"
                                  type="number"
                                  min={0}
                                  value={quantityField.value}
                                  onChange={quantityField.onChange}
                                  onBlur={quantityField.onBlur}
                                  error={fieldState.error?.message}
                                  autoComplete="off"
                                />
                              )}
                            />

                            <Controller
                              name={`options.${index}.discountType`}
                              control={control}
                              render={({field: discountField}) => (
                                <Select
                                  label="Discount type"
                                  options={DISCOUNT_TYPES}
                                  value={discountField.value}
                                  onChange={(value) => {
                                    discountField.onChange(value);

                                    if (value === 'none') {
                                      setValue(`options.${index}.amount`, '');
                                    }
                                  }}
                                  onBlur={discountField.onBlur}
                                />
                              )}
                            />

                            {discountType !== 'none' ? (
                              <Controller
                                name={`options.${index}.amount`}
                                control={control}
                                rules={{
                                  required: requiredMessage('Amount'),
                                  validate: (value) =>
                                    isNumber(value) || numberMessage('Amount'),
                                }}
                                render={({field: amountField, fieldState}) => (
                                  <TextField
                                    label="Amount"
                                    type="number"
                                    min={0}
                                    value={amountField.value}
                                    onChange={amountField.onChange}
                                    onBlur={amountField.onBlur}
                                    suffix={amountSuffix}
                                    error={fieldState.error?.message}
                                    autoComplete="off"
                                  />
                                )}
                              />
                            ) : null}
                          </InlineGrid>
                        </div>
                      );
                    })}

                    <Box padding="400">
                      <Button
                        fullWidth
                        variant="primary"
                        icon={PlusCircleIcon}
                        onClick={addOption}
                      >
                        Add option
                      </Button>
                    </Box>
                  </BlockStack>
                </Card>

                {saveMessage ? (
                  <div className="save-status" role="status">
                    {saveMessage}
                  </div>
                ) : null}
              </BlockStack>

              <aside className="preview-column" aria-label="Discount preview">
                <Card>
                  <BlockStack gap="400">
                    <Text as="h2" variant="headingMd">
                      Preview
                    </Text>

                    <BlockStack gap="200" align="center">
                      <Text as="h3" variant="headingMd" alignment="center">
                        {formValues.title || 'Untitled discount'}
                      </Text>
                      <Text as="p" variant="bodySm" alignment="center">
                        {formValues.description || 'No description'}
                      </Text>
                    </BlockStack>

                    <div className="preview-table-wrap">
                      <table className="preview-table">
                        <thead>
                          <tr>
                            <th>Title</th>
                            <th>Discount Type</th>
                            <th>Quantity</th>
                            <th>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewOptions.length ? (
                            previewOptions.map((option, index) => (
                              <tr key={`${option.title}-${index}`}>
                                <td>{option.title || '-'}</td>
                                <td>{getDiscountLabel(option.discountType)}</td>
                                <td>{option.quantity || '-'}</td>
                                <td>{formatAmount(option)}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="4">No options</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </BlockStack>
                </Card>
              </aside>
            </div>
          </form>
        </main>
      </div>
    </AppProvider>
  );
}

function getDiscountLabel(type) {
  return DISCOUNT_TYPES.find((item) => item.value === type)?.label || 'None';
}

function formatAmount(option) {
  if (option.discountType === 'none') {
    return '';
  }

  if (!option.amount) {
    return '-';
  }

  return option.discountType === 'percentage'
    ? `${option.amount} %`
    : `$ ${option.amount}`;
}

export default App;
