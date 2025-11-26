import React from "react";
import { z } from "zod";
import { Search, HelpCircle } from "lucide-react";
import { ProfessionType, ProfessionTypeArrayValues } from "../helpers/schema";
import { BRAZIL_STATES } from "../helpers/brazilData";
import {
  Form,
  useForm,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "./Form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./Select";
import { AutoComplete, Option } from "./AutoComplete";
import { Button } from "./Button";
import { Input } from "./Input";
import { Textarea } from "./Textarea";
import { Spinner } from "./Spinner";
import styles from "./ProfessionalsSearchForm.module.css";

const searchSchema = z.object({
    profession: z.string().min(1, "Por favor, informe uma profissão ou tipo de estabelecimento"),
  state: z.string().min(1, "Por favor, selecione o estado"),
  city: z.string().min(1, "Por favor, selecione a cidade"),
  googleApiKey: z.string().min(1, "A API Key do Google é obrigatória"),
  defaultMessage: z.string().optional().default(""),
});

export type SearchFormValues = z.infer<typeof searchSchema>;

interface ProfessionalsSearchFormProps {
  onSearch: (values: SearchFormValues) => void;
  isLoading: boolean;
}

export const ProfessionalsSearchForm = ({
  onSearch,
  isLoading,
}: ProfessionalsSearchFormProps) => {
  const [professionInput, setProfessionInput] = React.useState("");

  const form = useForm({
    schema: searchSchema,
    defaultValues: {
      profession: "" as ProfessionType,
      state: "",
      city: "",
      googleApiKey: "",
      defaultMessage: "",
    },
  });

  // Get current values from form state to drive the UI
  const selectedState = form.values.state;
  const selectedCity = form.values.city;

  const handleStateChange = (value: string) => {
    form.setValues((prev) => ({ ...prev, state: value, city: "" }));
  };

  const availableCities = selectedState
    ? BRAZIL_STATES[selectedState]?.cities || []
    : [];

  const professionOptions: Option[] = ProfessionTypeArrayValues.map((prof) => ({
    value: prof,
    label: prof,
  }));

  const currentProfessionOption: Option | undefined = form.values.profession
    ? { value: form.values.profession, label: form.values.profession }
    : undefined;

  return (
    <div className={styles.searchCard}>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSearch)}
          className={styles.formGrid}
        >
          {/* API Key Field */}
          <FormItem name="googleApiKey" className={styles.fullWidthItem}>
            <div className={styles.labelWithHelp}>
              <FormLabel>Google Places API Key</FormLabel>
              <a
                href="https://www.google.com/search?sca_esv=7cb5a2c0938f91b5&rlz=1C1CHZN_pt-BRBR1169BR1169&sxsrf=AE3TifOMW-6FWaRbGp7md-97M8uYYMZvnA:1764184896760&q=como+criar+uma+Google+Places+API+Key&spell=1&sa=X&ved=2ahUKEwjvtNvwxJCRAxWerpUCHU6XKDcQBSgAegQIDxAB&biw=1536&bih=695&dpr=1.25"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.helpLink}
              >
                <HelpCircle size={16} />
                <span>Como gerar uma API KEY?</span>
              </a>
            </div>
            <FormControl>
              <Input
                type="password"
                placeholder="Cole sua API Key do Google Cloud Console"
                value={form.values.googleApiKey}
                onChange={(e) =>
                  form.setValues((prev) => ({
                    ...prev,
                    googleApiKey: e.target.value,
                  }))
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>

          {/* Profession Field */}
                    <FormItem name="profession" className={styles.formItem}>
            <FormLabel>Profissão ou Tipo de Estabelecimento</FormLabel>
            <FormControl>
              <AutoComplete
                options={professionOptions}
                value={currentProfessionOption}
                onValueChange={(opt) => {
                  form.setValues((prev) => ({
                    ...prev,
                    profession: opt.value as ProfessionType,
                  }));
                }}
                inputValue={professionInput}
                onInputValueChange={(val) => {
                  setProfessionInput(val);
                  // Since allowFreeForm is true, we update the form value directly as user types
                  // but we might want to wait for blur or selection in some cases.
                  // However, for required validation to work smoothly with freeform,
                  // usually we want to sync them or let the AutoComplete's internal behavior handle selection.
                  // The AutoComplete component updates the value via onValueChange when an option is selected.
                  // For free-form text input that doesn't match an option, AutoComplete doesn't automatically call onValueChange
                  // with the raw text unless we handle it.
                  // Actually, the AutoComplete component as implemented in project context:
                  // - `handleBlur` calls `onInputValueChange` to reset to selected value if not free form.
                  // - It doesn't seem to expose a direct way to set "custom value" via `onValueChange` when typing freely.
                  // So we should manually update the form value when input changes if it doesn't match an option?
                  //
                  // Looking at `AutoComplete` implementation provided:
                  // It uses `allowFreeForm` to prevent resetting input on blur.
                  // It DOES NOT automatically call `onValueChange` with the custom string.
                  // So we must sync the form value with the input value here for free-form usage.
                  form.setValues((prev) => ({
                    ...prev,
                    profession: val as ProfessionType,
                  }));
                }}
                            placeholder="Selecione ou digite a profissão/estabelecimento"
                emptyMessage="Nenhuma profissão encontrada"
                allowFreeForm={true}
              />
            </FormControl>
            <FormMessage />
          </FormItem>

          <div className={styles.locationGroup}>
            {/* State Field */}
            <FormItem name="state" className={styles.formItem}>
              <FormLabel>Estado</FormLabel>
              <FormControl>
                <Select value={selectedState} onValueChange={handleStateChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="UF" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(BRAZIL_STATES)
                      .sort((a, b) => a[0].localeCompare(b[0]))
                      .map(([sigla, data]) => (
                        <SelectItem key={sigla} value={sigla}>
                          {sigla} - {data.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>

            {/* City Field */}
            <FormItem name="city" className={styles.formItem}>
              <FormLabel>Cidade</FormLabel>
              <FormControl>
                <Select
                  value={selectedCity}
                  onValueChange={(val) =>
                    form.setValues((prev) => ({ ...prev, city: val }))
                  }
                  disabled={!selectedState}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a cidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          </div>

          {/* Default Message Field */}
          <FormItem name="defaultMessage" className={styles.fullWidthItem}>
            <FormLabel>Mensagem Padrão (opcional)</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Digite uma mensagem para enviar via WhatsApp (opcional)"
                value={form.values.defaultMessage}
                onChange={(e) =>
                  form.setValues((prev) => ({
                    ...prev,
                    defaultMessage: e.target.value,
                  }))
                }
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>

          <div className={styles.buttonWrapper}>
            <Button
              type="submit"
              size="lg"
              className={styles.searchButton}
              disabled={isLoading}
            >
              {isLoading ? <Spinner size="sm" /> : <Search size={18} />}
              Buscar
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};